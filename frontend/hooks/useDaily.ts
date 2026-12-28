import { useQuery } from '@apollo/client';
import { GET_DAILY_FEATURE, type GetDailyFeatureResult } from '@/graphql/queries';
import type { DailyFeature } from '@/graphql/types';

/** Local calendar date as YYYY-MM-DD (the slice the backend keys daily picks on). */
export function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Verse + mantra of the day. Keyed by the local date so the cached pick turns
 * over at midnight without a manual refetch; deterministic on the backend, so
 * every client agrees on the same verse for a given day.
 */
export function useDailyFeature(): {
  daily: DailyFeature | null;
  loading: boolean;
  error?: Error;
} {
  const date = todayKey();
  const { data, loading, error } = useQuery<GetDailyFeatureResult>(GET_DAILY_FEATURE, {
    variables: { date },
  });
  return { daily: data?.dailyFeature ?? null, loading, error };
}