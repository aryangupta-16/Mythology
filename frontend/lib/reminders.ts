import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { getVerse, upcoming, verseOfDay } from './content';
import { parseDay } from './dates';
import { sacredDays } from './panchang';
import type { AppState } from './store';

const CHANNEL = 'daily';
// An iPhone keeps 64 waiting notifications at most, so these add up to fewer.
const DAYS_AHEAD = 30;
const FESTIVALS_AHEAD = 12;
const EKADASHI_DAYS = 90;
/** Around dusk through most of the year. */
const DIYA = { hour: 18, minute: 30 };

/** `date` happens once, `daily` every day. */
export type Reminder = { title: string; body: string; url: string } & ({ date: Date } | { daily: { hour: number; minute: number } });

/** The notifications that should be waiting on the phone, given the user's choices. */
export function planReminders(s: Pick<AppState, 'lang' | 'remind'>, now = new Date()): Reminder[] {
  const i = s.lang === 'hi' ? 1 : 0;
  const out: Reminder[] = [];
  const evening = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate() - 1, 18);
  if (s.remind.daily) {
    for (let d = 0; d < DAYS_AHEAD; d++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, s.remind.hour);
      if (date <= now) continue;
      const verse = getVerse(verseOfDay(date).id)!;
      out.push({ title: ['Verse for today', 'आज का श्लोक'][i]!, body: verse.meaning[i]!, url: `/verse/${verse.id}`, date });
    }
  }
  if (s.remind.diya) {
    out.push({
      title: ['Time to light the diya', 'दीप जलाने का समय'][i]!,
      body: ['A quiet minute before the evening begins.', 'संध्या से पहले एक शांत मिनट।'][i]!,
      url: '/guide/lighting-a-diya',
      daily: DIYA,
    });
  }
  if (s.remind.festivals) {
    for (const { festival, date } of upcoming(now).slice(0, FESTIVALS_AHEAD)) {
      const eve = evening(parseDay(date));
      if (eve <= now) continue;
      out.push({
        title: [`Tomorrow is ${festival.title[0]}`, `कल ${festival.title[1]} है`][i]!,
        body: festival.summary[i]!,
        url: `/festival/${festival.id}`,
        date: eve,
      });
    }
  }
  if (s.remind.ekadashi) {
    for (const day of sacredDays(now, EKADASHI_DAYS)) {
      const eve = evening(day.date);
      if (day.kind !== 'ekadashi' || eve <= now) continue;
      out.push({
        title: [`Tomorrow is ${day.title[0]}`, `कल ${day.title[1]} है`][i]!,
        body: ['See how to keep the fast.', 'व्रत की विधि देखें।'][i]!,
        url: '/guide/ekadashi-vrat',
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
      const { DATE, DAILY } = Notifications.SchedulableTriggerInputTypes;
      for (const r of plan) {
        await Notifications.scheduleNotificationAsync({
          content: { title: r.title, body: r.body, data: { url: r.url } },
          trigger: 'daily' in r ? { type: DAILY, ...r.daily, channelId: CHANNEL } : { type: DATE, date: r.date, channelId: CHANNEL },
        });
      }
    })
    .catch(() => {});
  return queue;
}
