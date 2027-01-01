"""Limits kept in memory. Run one worker, or each worker counts on its own."""

import time
from collections import deque
from collections.abc import Callable

from fastapi import Request


class Limiter:
    def __init__(self, per_window: int, window: int, per_day: int, clock: Callable[[], float] = time.time):
        self.per_window, self.window, self.per_day, self.clock = per_window, window, per_day, clock
        self.recent: dict[str, deque[float]] = {}
        self.day = -1
        self.today = 0

    def allow(self, who: str) -> bool:
        now = self.clock()
        if (day := int(now // 86400)) != self.day:
            self.day, self.today = day, 0
        if self.today >= self.per_day:
            return False
        if len(self.recent) > 10_000:
            self.recent = {k: v for k, v in self.recent.items() if v and v[-1] > now - self.window}
        times = self.recent.setdefault(who, deque())
        while times and times[0] <= now - self.window:
            times.popleft()
        if len(times) >= self.per_window:
            return False
        times.append(now)
        self.today += 1
        return True


def client_address(request: Request, trusted_proxies: int, header: str = "") -> str:
    """The caller's address. Each trusted proxy adds one entry at the right end of X-Forwarded-For."""
    if header and (address := request.headers.get(header, "").strip()):
        return address
    if trusted_proxies > 0:
        chain = [x.strip() for x in request.headers.get("x-forwarded-for", "").split(",") if x.strip()]
        if len(chain) >= trusted_proxies:
            return chain[-trusted_proxies]
    return request.client.host if request.client else "unknown"
