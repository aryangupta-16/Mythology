import { useCallback, useEffect, useRef, useState } from 'react';
import * as Speech from 'expo-speech';
import type { SpeechOptions } from 'expo-speech';

/** One voice at a time app-wide: the deity who started the latest utterance is
 * the only one whose completion clears its own "speaking" state. */
let activeId: number | null = null;

export interface AudioPlayerState {
  /** Whether this player is the one currently speaking. */
  speaking: boolean;
  play: () => void;
  stop: () => void;
}

const DEVANAGARI = /[\u0900-\u097F]/;

function defaultLanguageFor(text: string): string | undefined {
  // Devanagari (Sanskrit) text reads best via a Hindi voice; English otherwise.
  return DEVANAGARI.test(text) ? 'hi-IN' : 'en';
}

/**
 * Text-to-speech for verses and mantras via expo-speech. One voice at a time:
 * starting a new player stops any current utterance without leaving the old
 * player stuck in a "speaking" state.
 */
export function useAudioPlayer(text: string | null | undefined, options?: SpeechOptions): AudioPlayerState {
  const textRef = useRef(text);
  textRef.current = text;

  const idRef = useRef(0);
  if (idRef.current === 0) idRef.current = Math.round(Math.random() * 1e9);

  const [speaking, setSpeaking] = useState(false);

  const clearIfActive = useCallback(() => {
    if (activeId === idRef.current) {
      activeId = null;
      setSpeaking(false);
    }
  }, []);

  const stop = useCallback(() => {
    if (activeId !== idRef.current) return;
    Speech.stop();
    activeId = null;
    setSpeaking(false);
  }, []);

  const play = useCallback(() => {
    const textValue = textRef.current;
    if (!textValue) return;

    // Stop whatever else is playing first so utterances don't queue.
    if (activeId !== null && activeId !== idRef.current) {
      Speech.stop();
    }
    activeId = idRef.current;
    setSpeaking(true);

    Speech.speak(textValue, {
      ...options,
      language: options?.language ?? defaultLanguageFor(textValue),
      rate: options?.rate ?? 0.95,
      onDone: clearIfActive,
      onStopped: clearIfActive,
      onError: clearIfActive,
    });
  }, [options, clearIfActive]);

  // Stop on unmount only if this player is the current voice.
  useEffect(() => () => stop(), [stop]);

  return { speaking, play, stop };
}