import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'scripture.companion/conversationId';

/** Persists a server conversation id so the chat tab can resume it on next
 * launch. Used by the history screen when the user picks a past chat. */
export async function persistConversationId(id: string): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, id);
  } catch {
    // non-fatal: the chat can still proceed in-memory this session
  }
}

/**
 * Tracks the app's chat conversation on this device (no auth/accounts — the
 * only local continuity Phase 4 requires).
 *
 * The value is the SERVER-assigned conversation id, not a client-generated
 * UUID: the backend creates a conversation only when `POST /chat` is called
 * *without* an existing `conversation_id`, and returns its real id. Passing a
 * made-up id (as the old design did) 404s. So:
 *  - before the first send `conversationId` is null (and /chat is called
 *    without one, which seeds a fresh server conversation);
 *  - `setConversationId` persists the server id returned by that call so
 *    reloads can resume history;
 *  - `reset` clears it when the stored id no longer exists server-side.
 */
export function useConversationId(): {
  conversationId: string | null;
  ready: boolean;
  setConversationId: (id: string) => Promise<void>;
  reset: () => Promise<void>;
} {
  const [conversationId, setConversationIdState] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let id: string | null = null;
      try {
        id = await AsyncStorage.getItem(STORAGE_KEY);
      } catch {
        // storage unavailable — just start with no conversation
      }
      if (!cancelled) setConversationIdState(id);
      if (!cancelled) setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setConversationId = useCallback(async (id: string) => {
    await persistConversationId(id);
    setConversationIdState(id);
  }, []);

  const reset = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch {
      // nothing to recover
    }
    setConversationIdState(null);
  }, []);

  return { conversationId, ready, setConversationId, reset };
}