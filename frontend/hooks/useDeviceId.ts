import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

const STORAGE_KEY = 'scripture.companion/deviceId';

/**
 * A stable, anonymous device identifier for this install. Without accounts, the
 * backend uses this to bind conversations and enforce chat budgets/rate limits.
 * Generated once and persisted; cleared only with the app's data.
 */
export function useDeviceId(): {
  deviceId: string | null;
  ready: boolean;
} {
  const [deviceId, setDeviceId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let id: string | null = null;
      try {
        id = await AsyncStorage.getItem(STORAGE_KEY);
      } catch {
        // storage unavailable — generate an ephemeral id below
      }
      if (!id) {
        id = Crypto.randomUUID();
        try {
          await AsyncStorage.setItem(STORAGE_KEY, id);
        } catch {
          // keep the in-memory id even if persistence fails
        }
      }
      if (!cancelled) {
        setDeviceId(id);
        setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { deviceId, ready };
}