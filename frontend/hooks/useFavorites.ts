import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'scripture.companion/favorites';

/**
 * Saved nodes (A13). Favorites are just node slugs persisted locally — no
 * accounts back them, exactly like the rest of the app. The Saved tab reads
 * `slugs` and fetches each node by slug; the heart on node detail toggles.
 */
export function useFavorites(): {
  slugs: string[];
  ready: boolean;
  isFavorite: (slug: string) => boolean;
  toggle: (slug: string) => Promise<boolean>;
} {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let stored: string[] = [];
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) stored = JSON.parse(raw) as string[];
      } catch {
        // unreadable or missing — start empty
      }
      if (!cancelled) {
        setSlugs(Array.isArray(stored) ? stored : []);
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const isFavorite = useCallback((slug: string) => slugs.includes(slug), [slugs]);

  const toggle = useCallback(async (slug: string) => {
    let next: string[] = [];
    setSlugs((prev) => {
      next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [slug, ...prev];
      return next;
    });
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // keep the in-memory state even if persistence fails
    }
    return next.includes(slug);
  }, []);

  return { slugs, ready, isFavorite, toggle };
}