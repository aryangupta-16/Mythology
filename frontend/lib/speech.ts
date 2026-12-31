import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef, useState } from 'react';

export type Line = { text: string; lang: 'en' | 'hi' };

/**
 * Reads a list of lines aloud with the phone's own voice, one at a time, so the
 * screen can follow along. Leaving the screen always stops the reading.
 */
export function useReader(lines: Line[], { rate = 0.9, repeat = false, onEnd }: { rate?: number; repeat?: boolean; onEnd?: () => void } = {}) {
  const [index, setIndex] = useState(-1);
  // Each start gets a number. Callbacks from an older run are ignored.
  const run = useRef(0);
  const at = useRef(0);
  const latest = useRef({ lines, rate, repeat, onEnd });
  latest.current = { lines, rate, repeat, onEnd };

  const speak = useCallback((i: number, id: number) => {
    if (id !== run.current) return;
    const line = latest.current.lines[i];
    if (!line) {
      at.current = 0;
      if (latest.current.repeat && i > 0) return speak(0, id);
      setIndex(-1);
      latest.current.onEnd?.();
      return;
    }
    at.current = i;
    setIndex(i);
    Speech.speak(line.text, {
      language: line.lang === 'hi' ? 'hi-IN' : 'en-IN',
      rate: latest.current.rate,
      onDone: () => speak(i + 1, id),
      onError: () => {
        if (id === run.current) setIndex(-1);
      },
    });
  }, []);

  const pause = useCallback(() => {
    run.current += 1;
    void Speech.stop();
    setIndex(-1);
  }, []);

  /** Starts at a line. With no argument it carries on from where it was paused. */
  const play = useCallback(
    async (from?: number) => {
      const id = ++run.current;
      await Speech.stop();
      speak(from ?? at.current, id);
    },
    [speak],
  );

  const restart = useCallback(() => {
    at.current = 0;
  }, []);

  useEffect(
    () => () => {
      run.current += 1;
      void Speech.stop();
    },
    [],
  );

  return { index, playing: index >= 0, play, pause, restart };
}

/** False only when the phone lists its voices and none of them can read Hindi. */
export function useHindiVoice(): boolean {
  const [ok, setOk] = useState(true);
  useEffect(() => {
    let live = true;
    Speech.getAvailableVoicesAsync()
      .then((v) => live && setOk(v.length === 0 || v.some((x) => /^hi\b/i.test(x.language))))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return ok;
}
