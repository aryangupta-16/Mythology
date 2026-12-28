"""In-process rate limiting for anonymous chat abuse/cost control.

There is no user/auth system in v1, so every client is treated as anonymous and
identified by whatever identity prefix it sends (device_id, or session_id as a
fallback). Budgets are enforced per process in memory; because the app is
deployed as a single uvicorn worker today this is an honest guard, and the
interface deliberately mirrors what a Redis-backed limiter would look like so
multi-worker deployments can swap the implementation without touching callers.

The limiter exposes two independent checks:

* ``daily_budget`` — hard cap of ``limit`` turns per UTC day per identity.
* ``min_interval`` — at most one turn every ``interval`` seconds per identity.
"""

from __future__ import annotations

import time
from dataclasses import dataclass
from datetime import date

DEFAULT_DAILY_BUDGET = 60
DEFAULT_MIN_INTERVAL_SECONDS = 1.0


@dataclass
class RateLimitStatus:
    """Result of an allowance check. ``allowed=True`` means the caller may go
    ahead; otherwise ``retry_after_seconds`` is the soonest acceptable re-try."""

    allowed: bool
    daily_budget: int
    daily_count: int
    retry_after_seconds: float | None = None


class RateLimiter:
    """Sliding per-day + per-interval limiter keyed by an arbitrary identity
    string. Not safe to share across processes on its own."""

    def __init__(
        self,
        *,
        daily_budget: int = DEFAULT_DAILY_BUDGET,
        min_interval_seconds: float = DEFAULT_MIN_INTERVAL_SECONDS,
    ) -> None:
        self.daily_budget = daily_budget
        self.min_interval_seconds = min_interval_seconds
        # identity -> (utc_date, count_of_turns_that_day)
        self._daily: dict[str, tuple[date, int]] = {}
        # identity -> unix timestamp of the last allowed turn
        self._last_turn: dict[str, float] = {}

    def allow(self, identity: str, *, now: float | None = None) -> RateLimitStatus:
        """Check whether ``identity`` may make another request now."""
        now = now if now is not None else time.time()
        today = date.fromtimestamp(now)

        day_entry = self._daily.get(identity)
        if day_entry is None or day_entry[0] != today:
            daily_count = 0
        else:
            daily_count = day_entry[1]

        if daily_count >= self.daily_budget:
            return RateLimitStatus(
                allowed=False,
                daily_budget=self.daily_budget,
                daily_count=daily_count,
                retry_after_seconds=self._seconds_until_tomorrow(now),
            )

        last = self._last_turn.get(identity)
        if last is not None and now - last < self.min_interval_seconds:
            return RateLimitStatus(
                allowed=False,
                daily_budget=self.daily_budget,
                daily_count=daily_count,
                retry_after_seconds=round(self.min_interval_seconds - (now - last), 3),
            )

        # Consume allowance.
        self._daily[identity] = (today, daily_count + 1)
        self._last_turn[identity] = now
        return RateLimitStatus(
            allowed=True,
            daily_budget=self.daily_budget,
            daily_count=daily_count + 1,
            retry_after_seconds=None,
        )

    def reset(self) -> None:
        """Clear all state (used by tests and identity churn)."""
        self._daily.clear()
        self._last_turn.clear()

    @staticmethod
    def _seconds_until_tomorrow(now: float) -> int:
        from datetime import datetime, time as dtime, timedelta

        now_dt = datetime.fromtimestamp(now)
        midnight = datetime.combine(now_dt.date() + timedelta(days=1), dtime.min)
        return max(1, int((midnight - now_dt).total_seconds()))