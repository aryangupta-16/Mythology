import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getVerse, upcoming, verseOfDay } from './content';
import { parseDay } from './dates';
import type { AppState } from './store';

const CHANNEL = 'daily';
const DAYS_AHEAD = 30;
const FESTIVALS_AHEAD = 12;

export type Reminder = { title: string; body: string; url: string; date: Date };

/** The notifications that should be waiting on the phone, given the user's choices. */
export function planReminders(s: Pick<AppState, 'lang' | 'remind'>, now = new Date()): Reminder[] {
  const i = s.lang === 'hi' ? 1 : 0;
  const out: Reminder[] = [];
  if (s.remind.daily) {
    for (let d = 0; d < DAYS_AHEAD; d++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, s.remind.hour);
      if (date <= now) continue;
      const verse = getVerse(verseOfDay(date).id)!;
      out.push({ title: ['Verse for today', 'आज का श्लोक'][i]!, body: verse.meaning[i]!, url: `/verse/${verse.id}`, date });
    }
  }
  if (s.remind.festivals) {
    for (const { festival, date } of upcoming(now).slice(0, FESTIVALS_AHEAD)) {
      const day = parseDay(date);
      const eve = new Date(day.getFullYear(), day.getMonth(), day.getDate() - 1, 18);
      if (eve <= now) continue;
      out.push({
        title: [`Tomorrow is ${festival.title[0]}`, `कल ${festival.title[1]} है`][i]!,
        body: festival.summary[i]!,
        url: `/festival/${festival.id}`,
        date: eve,
      });
    }
  }
  return out;
}

/** Asks for permission. Resolves to false when the user says no. */
export async function allowReminders(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Daily verse and festivals',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

let queue = Promise.resolve();

/** Replaces everything scheduled with a fresh plan. Calls run one after another. */
export function syncReminders(s: Pick<AppState, 'lang' | 'remind'>): Promise<void> {
  if (Platform.OS === 'web') return Promise.resolve();
  queue = queue
    .then(async () => {
      await Notifications.cancelAllScheduledNotificationsAsync();
      const plan = planReminders(s);
      if (!plan.length || !(await Notifications.getPermissionsAsync()).granted) return;
      for (const r of plan) {
        await Notifications.scheduleNotificationAsync({
          content: { title: r.title, body: r.body, data: { url: r.url } },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date, channelId: CHANNEL },
        });
      }
    })
    .catch(() => {});
  return queue;
}
