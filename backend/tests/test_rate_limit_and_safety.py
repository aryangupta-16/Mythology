"""Unit tests for the rate limiter and chat red-flag detection."""

import asyncio
import time

import pytest

from app.rate_limit import RateLimiter
from app.rag.chat_service import detect_crisis, detect_mode
from app.rag.prompts import SAFETY_SECTION, build_user_prompt


class TestRateLimiter:
    async def test_allows_within_budget(self):
        limiter = RateLimiter(daily_budget=3, min_interval_seconds=0.0)
        for i in range(3):
            status = limiter.allow("dev-1")
            assert status.allowed is True, f"request {i} should be allowed"
            assert status.daily_count == i + 1

    async def test_blocks_over_budget(self):
        limiter = RateLimiter(daily_budget=2, min_interval_seconds=0.0)
        limiter.allow("dev-1")
        limiter.allow("dev-1")
        status = limiter.allow("dev-1")
        assert status.allowed is False
        assert status.retry_after_seconds is not None

    async def test_identities_are_independent(self):
        limiter = RateLimiter(daily_budget=1, min_interval_seconds=0.0)
        assert limiter.allow("a").allowed is True
        assert limiter.allow("a").allowed is False
        assert limiter.allow("b").allowed is True

    async def test_daily_bucket_rolls_over(self):
        limiter = RateLimiter(daily_budget=1, min_interval_seconds=0.0)
        limiter.allow("dev-1", now=time.time() - 86400)
        # A new UTC day -> fresh budget.
        assert limiter.allow("dev-1").allowed is True

    async def test_min_interval_blocks_rapid_followup(self):
        limiter = RateLimiter(daily_budget=10, min_interval_seconds=5.0)
        now = time.time()
        assert limiter.allow("dev-1", now=now).allowed is True
        status = limiter.allow("dev-1", now=now + 1.0)
        assert status.allowed is False
        assert 3.0 <= status.retry_after_seconds <= 4.0

        # Enough time later -> allowed again and counts toward the daily budget.
        status = limiter.allow("dev-1", now=now + 5.0)
        assert status.allowed is True
        assert status.daily_count == 2


class TestDetectCrisis:
    async def test_direct_suicidal_phrases(self):
        for msg in (
            "I want to die",
            "I feel like ending my life",
            "I'm thinking about self harm",
            "I don't want to live anymore",
            "no one would miss me",
            "I can't go on",
        ):
            assert detect_crisis(msg) is True, f"crisis not detected: {msg!r}"

    async def test_normal_spiritual_talk_not_crisis(self):
        for msg in (
            "Tell me about Krishna and death",
            "What does the Gita say about fear?",
            "I wish to end my meditation practice",
            "Why do we kill our desires?",
        ):
            assert detect_crisis(msg) is False, f"false positive: {msg!r}"

    async def test_mode_detector_still_works(self):
        assert detect_mode("please help me, I feel anxious") is True
        assert detect_mode("who is Lakshmi?") is False


class TestCrisisPromptSafety:
    async def test_system_prompt_carries_safety_section(self):
        assert "Safety (non-negotiable" in SAFETY_SECTION
        assert "988" in SAFETY_SECTION
        from app.rag import prompts

        assert SAFETY_SECTION in prompts.FACTUAL_SYSTEM_PROMPT
        assert SAFETY_SECTION in prompts.CONVERSATIONAL_SYSTEM_PROMPT

    async def test_crisis_flag_adds_safety_instruction(self):
        prompt = build_user_prompt(
            "I want to die",
            [],
            grounded=False,
            crisis=True,
        )
        assert "[Safety:" in prompt
        assert "support resources" in prompt

    async def test_normal_prompt_has_no_safety_flag(self):
        prompt = build_user_prompt("who is Lakshmi?", [], grounded=True)
        assert "[Safety:" not in prompt