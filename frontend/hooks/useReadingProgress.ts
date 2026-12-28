import { useCallback, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'scripture.companion/storyProgress';

type ProgressMap = Record<string, number>;

/**
 * Remember where a reader left off in a story so reopening it resumes at that
 * scroll offset. Progress is saved per story slug as a plain y-offset (no
 * chapter index — story bodies are single passages, so position in the text is
 * the position in the scroll). Writes are debounced, and storage failures are
 * swallowed: progress is a nicety, never a requirement.
 */
export function useReadingProgress(slug: string): {
  savedOffset: number | null;
  record: (y: number) => void;
} {
  const [savedOffset, setSavedOffset] = useState<number | null>(null);
  const cacheRef = useRef<ProgressMap>({});
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let map: ProgressMap = {};
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        map = raw ? (JSON.parse(raw) as ProgressMap) : {};
      } catch {
        // storage unavailable — start fresh
      }
      cacheRef.current = map;
      if (!cancelled) setSavedOffset(map[slug] ?? null);
    })();
    return () => {
      cancelled = true;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [slug]);

  const record = useCallback(
    (y: number) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        try {
          const next = { ...cacheRef.current, [slug]: y };
          cacheRef.current = next;
          void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // nothing to recover
        }
      }, 400);
    },
    [slug],
  );

  return { savedOffset, record };
}