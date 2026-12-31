import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState as NativeAppState } from 'react-native';
import { getLocales } from './locale';
import { dayKey } from './dates';
import type { Pair } from './content';

export type Lang = 'en' | 'hi';
export type Task = 'verse' | 'diya' | 'japa' | 'story';
export type SavedKind = 'story' | 'verse' | 'prayer' | 'deity' | 'temple' | 'festival' | 'guide';
export type Citation = { type: string; id: string; title: Pair };
export type ChatMessage = { id: string; role: 'user' | 'assistant'; text: string; sources?: Citation[] };
export type Chat = { id: string; updated: number; messages: ChatMessage[] };

/** So many malas a day for so many days. `met` lists the days on which it was done. */
export type Goal = { malas: number; days: number; met: string[] };

export type AppState = {
  lang: Lang;
  theme: 'system' | 'light' | 'dark';
  textSize: 0 | 1 | 2;
  onboarded: boolean;
  aiConsent: boolean;
  /** `kind:id`, newest first. */
  saved: string[];
  /** Fraction read, by story id. 1 means finished. */
  progress: Record<string, number>;
  /** Story ids, most recently opened first. */
  recent: string[];
  days: Record<string, Partial<Record<Task, boolean>>>;
  /** `counts` holds today's repetitions for each mantra, `totals` all of them. */
  japa: { mantra: string; day: string; counts: Record<string, number>; totals: Record<string, number>; goal: Goal | null };
  remind: { daily: boolean; hour: number; festivals: boolean; ekadashi: boolean; diya: boolean };
  /** The reader has answered the offer of reminders, so it is not made again. */
  remindAsked: boolean;
  chats: Chat[];
};

export const initialState: AppState = {
  lang: 'en',
  theme: 'system',
  textSize: 0,
  onboarded: false,
  aiConsent: false,
  saved: [],
  progress: {},
  recent: [],
  days: {},
  japa: { mantra: 'om-namah-shivaya', day: '', counts: {}, totals: {}, goal: null },
  remind: { daily: false, hour: 7, festivals: false, ekadashi: false, diya: false },
  remindAsked: false,
  chats: [],
};

const KEY = 'punyakatha/state';
const MAX_CHATS = 30;

type Ctx = {
  state: AppState;
  ready: boolean;
  update: (fn: (s: AppState) => Partial<AppState>) => void;
  reset: () => Promise<void>;
};

const AppContext = createContext<Ctx>({
  state: initialState,
  ready: true,
  update: () => {},
  reset: async () => {},
});

export const MALA = 108;

/** Today's count for one mantra. Yesterday's counts are ignored. */
export const countToday = (s: Pick<AppState, 'japa'>, mantra = s.japa.mantra, now = new Date()): number =>
  s.japa.day === dayKey(now) ? (s.japa.counts[mantra] ?? 0) : 0;

/** Adds or takes away one repetition, and notes the day when it completes the goal. */
export function countJapa(japa: AppState['japa'], by: 1 | -1, now = new Date()): AppState['japa'] {
  const today = dayKey(now);
  const counts = japa.day === today ? japa.counts : {};
  const count = (counts[japa.mantra] ?? 0) + by;
  if (count < 0) return japa;
  const next = { ...counts, [japa.mantra]: count };
  const totals = { ...japa.totals, [japa.mantra]: Math.max(0, (japa.totals[japa.mantra] ?? 0) + by) };
  return setGoal({ ...japa, day: today, counts: next, totals }, japa.goal, now);
}

/** Sets the goal, counting today if its malas are already done. */
export function setGoal(japa: AppState['japa'], goal: Goal | null, now = new Date()): AppState['japa'] {
  const today = dayKey(now);
  const sum = japa.day === today ? Object.values(japa.counts).reduce((a, b) => a + b, 0) : 0;
  if (!goal) return { ...japa, goal };
  const others = goal.met.filter((d) => d !== today);
  return { ...japa, goal: { ...goal, met: sum >= goal.malas * MALA ? [...others, today] : others } };
}

/** Earlier versions kept a single count for the chosen mantra. */
function japaFrom(old?: Partial<AppState['japa']> & { count?: number }): AppState['japa'] {
  const { count, ...rest } = old ?? {};
  const japa = { ...initialState.japa, ...rest };
  return count && !rest.counts ? { ...japa, counts: { [japa.mantra]: count } } : japa;
}

/** Merges stored data over the defaults, so a missing or damaged field never breaks the app. */
export function hydrate(raw: string | null, deviceLang: Lang): AppState {
  const base = { ...initialState, lang: deviceLang };
  if (!raw) return base;
  try {
    const s = JSON.parse(raw) as Partial<AppState>;
    if (!s || typeof s !== 'object') return base;
    return {
      ...base,
      ...s,
      japa: japaFrom(s.japa),
      remind: { ...base.remind, ...s.remind },
      saved: Array.isArray(s.saved) ? s.saved : [],
      recent: Array.isArray(s.recent) ? s.recent : [],
      chats: Array.isArray(s.chats) ? s.chats : [],
    };
  } catch {
    return base;
  }
}

/** One persisted store for everything the app remembers. It all stays on the phone. */
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const [ready, setReady] = useState(false);
  const latest = useRef(state);
  const dirty = useRef(false);

  const flush = useCallback(async () => {
    if (!dirty.current) return;
    dirty.current = false;
    await AsyncStorage.setItem(KEY, JSON.stringify(latest.current)).catch(() => {
      dirty.current = true;
    });
  }, []);

  useEffect(() => {
    const deviceLang: Lang = getLocales().startsWith('hi') ? 'hi' : 'en';
    AsyncStorage.getItem(KEY)
      .catch(() => null)
      .then((raw) => {
        latest.current = hydrate(raw, deviceLang);
        setState(latest.current);
        setReady(true);
      });
    const sub = NativeAppState.addEventListener('change', (s) => {
      if (s !== 'active') void flush();
    });
    return () => sub.remove();
  }, [flush]);

  // Writes are grouped, so a run of japa taps is one write instead of a hundred.
  useEffect(() => {
    if (!ready || !dirty.current) return;
    const timer = setTimeout(() => void flush(), 400);
    return () => clearTimeout(timer);
  }, [state, ready, flush]);

  const update = useCallback<Ctx['update']>((fn) => {
    latest.current = { ...latest.current, ...fn(latest.current) };
    dirty.current = true;
    setState(latest.current);
  }, []);

  const reset = useCallback(async () => {
    const { lang, theme, textSize } = latest.current;
    latest.current = { ...initialState, lang, theme, textSize, onboarded: true };
    dirty.current = false;
    setState(latest.current);
    await AsyncStorage.setItem(KEY, JSON.stringify(latest.current)).catch(() => {});
  }, []);

  const value = useMemo(() => ({ state, ready, update, reset }), [state, ready, update, reset]);
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);

/** Picks the current language: `t('Save', 'सहेजें')` for interface text, `p(pair)` for content. */
export function useText() {
  const { state } = useApp();
  const hi = state.lang === 'hi';
  return useMemo(
    () => ({
      hi,
      lang: state.lang,
      t: (en: string, hindi: string) => (hi ? hindi : en),
      p: (pair: readonly [string, string]) => pair[hi ? 1 : 0],
    }),
    [hi, state.lang],
  );
}

export function useSaved(kind: SavedKind, id: string) {
  const { state, update } = useApp();
  const key = `${kind}:${id}`;
  return {
    saved: state.saved.includes(key),
    toggle: () =>
      update((s) => ({
        saved: s.saved.includes(key) ? s.saved.filter((k) => k !== key) : [key, ...s.saved],
      })),
  };
}

export function useMarkDone() {
  const { update } = useApp();
  return useCallback(
    (task: Task, done = true) =>
      update((s) => {
        const today = dayKey();
        if (!!s.days[today]?.[task] === done) return {};
        return { days: { ...s.days, [today]: { ...s.days[today], [task]: done } } };
      }),
    [update],
  );
}

/** Consecutive days with at least one practice done. Today counts once something is done. */
export function streak(days: AppState['days'], now = new Date()): number {
  const did = (d: Date) => Object.values(days[dayKey(d)] ?? {}).some(Boolean);
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!did(d)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (did(d)) {
    n += 1;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function saveChat(chats: Chat[], chat: Chat): Chat[] {
  return [chat, ...chats.filter((c) => c.id !== chat.id)].slice(0, MAX_CHATS);
}
