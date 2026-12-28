import * as Notifications from 'expo-notifications';
import { dayKey, daysUntil } from '../dates';
import { getPanchang, sacredDays } from '../panchang';
import { planReminders, syncReminders } from '../reminders';
import { search } from '../search';
import { hydrate, initialState, saveChat, streak, type Chat } from '../store';
import { toRoman } from '../translit';
import { ask, ChatError } from '../chat';

describe('panchang', () => {
  test('names known days', () => {
    expect(getPanchang(new Date(2026, 11, 28)).full[0]).toBe('Paush Krishna Panchami');
    expect(getPanchang(new Date(2027, 9, 29)).full[1]).toMatch(/^कार्तिक/);
  });
  test('two Ekadashis, one Purnima and one Amavasya in each lunar month', () => {
    const days = sacredDays(new Date(2027, 0, 1), 365);
    const n = (k: string) => days.filter((d) => d.kind === k).length;
    expect(n('ekadashi')).toBeGreaterThanOrEqual(24);
    expect(n('ekadashi')).toBeLessThanOrEqual(25);
    expect([12, 13]).toContain(n('purnima'));
    expect([12, 13]).toContain(n('amavasya'));
  });
  test('2027 Ekadashis agree with the published list for New Delhi', () => {
    const published =
      '01-03 01-18 02-02 02-17 03-04 03-18 04-02 04-17 05-02 05-16 06-01 06-14 06-30 07-14 07-29 08-12 08-28 09-11 09-26 10-11 10-25 11-10 11-24 12-09 12-23';
    const ours = sacredDays(new Date(2027, 0, 1), 365).filter((d) => d.kind === 'ekadashi');
    expect(ours.map((d) => dayKey(d.date).slice(5)).join(' ')).toBe(published);
    expect(ours[1]!.title[0]).toBe('Paush Putrada Ekadashi');
  });
  test('finds the extra month of 2026', () => {
    expect(getPanchang(new Date(2026, 4, 25)).month[0]).toBe('Adhik Jyeshtha');
  });
});

test('search understands different spellings', () => {
  const first = (q: string) => search(q)[0]?.id;
  for (const q of ['Ganesh', 'ganesha', 'GANESH ', 'गणेश']) expect(first(q)).toBe('ganesha');
  for (const q of ['Laxmi', 'lakshmi', 'लक्ष्मी']) expect(first(q)).toBe('lakshmi');
  expect(first('hanuman chalisa')).toBe('hanuman-chalisa');
  expect(first('diwali')).toBe('diwali');
  expect(search('   ')).toEqual([]);
  expect(search('zzzzqq')).toEqual([]);
});

describe('stored state', () => {
  test('damaged or old data falls back to defaults', () => {
    expect(hydrate(null, 'hi').lang).toBe('hi');
    expect(hydrate('{broken', 'en')).toEqual(initialState);
    expect(hydrate('null', 'en')).toEqual(initialState);
    const s = hydrate(JSON.stringify({ lang: 'hi', saved: 'x', remind: { daily: true } }), 'en');
    expect(s).toMatchObject({ lang: 'hi', saved: [], remind: { daily: true, hour: 7, festivals: false } });
  });
  test('streak counts back from today or yesterday', () => {
    const now = new Date(2027, 0, 2, 9);
    const days = { '2027-01-01': { diya: true }, '2026-12-31': { japa: true }, '2026-12-29': { story: true } };
    expect(streak(days, now)).toBe(2);
    expect(streak({ ...days, '2027-01-02': { verse: true } }, now)).toBe(3);
    expect(streak({ '2027-01-02': { verse: false } }, now)).toBe(0);
  });
  test('chats keep the newest first and never pile up', () => {
    const chat = (id: string): Chat => ({ id, updated: 0, messages: [] });
    let list: Chat[] = [];
    for (let i = 0; i < 40; i++) list = saveChat(list, chat(String(i)));
    expect(list).toHaveLength(30);
    list = saveChat(list, chat('20'));
    expect(list[0]!.id).toBe('20');
    expect(list.filter((c) => c.id === '20')).toHaveLength(1);
  });
});

test('days are counted by date, not by hours', () => {
  expect(daysUntil('2027-01-15', new Date(2027, 0, 14, 23, 59))).toBe(1);
  expect(daysUntil('2027-01-15', new Date(2027, 0, 15, 0, 1))).toBe(0);
});

test('Devanagari reads naturally in English letters', () => {
  expect(toRoman('जय हनुमान ज्ञान गुन सागर ।', 'hi')).toBe('Jay hanumaan gyaan gun saagar');
  expect(toRoman('ॐ नमः शिवाय', 'sa')).toMatch(/^Om namah shivaaya$/);
});

describe('reminders', () => {
  const now = new Date(2026, 11, 28, 8);
  test('nothing is planned unless asked for', () => {
    expect(planReminders({ lang: 'en', remind: { daily: false, hour: 7, festivals: false } }, now)).toEqual([]);
  });
  test('all are in the future, within the limit of 64, and in the chosen language', () => {
    const plan = planReminders({ lang: 'hi', remind: { daily: true, hour: 7, festivals: true } }, now);
    expect(plan.length).toBeGreaterThan(30);
    expect(plan.length).toBeLessThanOrEqual(64);
    expect(plan.every((r) => r.date > now && /[\u0900-\u097f]/.test(r.title))).toBe(true);
    expect(plan.find((r) => r.url === '/festival/makar-sankranti')!.date).toEqual(new Date(2027, 0, 14, 18));
  });
  test('a change replaces the old schedule', async () => {
    await syncReminders({ lang: 'en', remind: { daily: true, hour: 7, festivals: false } });
    expect(Notifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalled();
    expect(jest.mocked(Notifications.scheduleNotificationAsync).mock.calls.length).toBeGreaterThanOrEqual(29);
  });
});

describe('asking a question', () => {
  class FakeXhr {
    static last: FakeXhr;
    status = 200;
    responseText = '';
    body = '';
    onprogress = () => {};
    onload = () => {};
    onerror = () => {};
    abort = jest.fn();
    open = jest.fn();
    setRequestHeader = jest.fn();
    constructor() {
      FakeXhr.last = this;
    }
    send(b: string) {
      this.body = b;
    }
    push(s: string) {
      this.responseText += s;
      this.onprogress();
    }
  }
  const real = globalThis.XMLHttpRequest;
  beforeAll(() => void (globalThis.XMLHttpRequest = FakeXhr as never));
  afterAll(() => void (globalThis.XMLHttpRequest = real));
  const start = (onText = jest.fn()) => ({ onText, ...ask([{ id: '1', role: 'user', text: 'Who is Shiva?' }], 'en', onText), xhr: FakeXhr.last });

  test('text arrives piece by piece, even when split mid-event', async () => {
    const { promise, onText, xhr } = start();
    expect(JSON.parse(xhr.body)).toEqual({ lang: 'en', messages: [{ role: 'user', content: 'Who is Shiva?' }] });
    xhr.push('event: delta\ndata: {"text":"Har"}\n\nevent: delta\nda');
    xhr.push('ta: {"text":" Har"}\n\n');
    xhr.push('event: done\ndata: {"sources":[{"type":"deity","id":"shiva","title":["Shiva","शिव"]}]}\n\n');
    xhr.onload();
    await expect(promise).resolves.toMatchObject({ text: 'Har Har', sources: [{ id: 'shiva' }] });
    expect(onText.mock.calls.map((c) => c[0])).toEqual(['Har', 'Har Har']);
  });
  test.each([[429, 'limit'], [503, 'busy'], [500, 'failed']])('status %i is reported as %s', async (status, kind) => {
    const { promise, xhr } = start();
    xhr.status = status;
    xhr.onload();
    await expect(promise).rejects.toMatchObject({ kind });
  });
  test('a cut-off answer, a lost network and Stop all end the wait', async () => {
    const cut = start();
    cut.xhr.push('event: delta\ndata: {"text":"Har"}\n\n');
    cut.xhr.onload();
    await expect(cut.promise).rejects.toBeInstanceOf(ChatError);
    const lost = start();
    lost.xhr.onerror();
    await expect(lost.promise).rejects.toMatchObject({ kind: 'offline' });
    const stopped = start();
    stopped.stop();
    await expect(stopped.promise).rejects.toMatchObject({ kind: 'stopped' });
    expect(stopped.xhr.abort).toHaveBeenCalled();
  });
});
