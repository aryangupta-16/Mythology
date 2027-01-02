import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { DeviceEventEmitter, Platform, StyleSheet } from 'react-native';
import { getDeity } from '@/lib/content';
import { initialState } from '@/lib/store';

jest.mock('expo-font', () => ({ useFonts: () => [true, null], isLoaded: () => true, loadAsync: async () => {} }));

const open = async (url: string, state: object = {}) => {
  await AsyncStorage.setItem('punyakatha/state', JSON.stringify({ ...initialState, onboarded: true, ...state }));
  await renderRouter('./app', { initialUrl: url });
};
const see = (text: string | RegExp) => waitFor(() => expect(screen.getAllByText(text).length).toBeGreaterThan(0));

beforeEach(() => AsyncStorage.clear());

test('a new reader chooses Hindi and lands on a Hindi home page', async () => {
  await renderRouter('./app', { initialUrl: '/' });
  await see('Begin');
  await fireEvent.press(screen.getByLabelText('हिंदी'));
  await fireEvent.press(screen.getByLabelText('आरंभ करें'));
  await see(/कृष्ण|शुक्ल|पूर्णिमा|अमावस्या/);
});

test.each([
  ['/explore', 'Stories'],
  ['/prayers', /Hanuman Chalisa/],
  ['/ask', /Ask/],
  ['/me', /Saved/],
  ['/story/shiva-halahala', /Shiva/],
  ['/series/krishna-katha', "Krishna's story"],
  ['/deity/ganesha', /Ganesha/],
  ['/temple/kedarnath', /Kedarnath/],
  ['/festival/diwali', /Diwali/],
  ['/prayer/hanuman-chalisa', /Chalisa/],
  ['/guide/karma', /Karma/],
  ['/verse/bg-2-47', /Gita/],
  ['/gita', /Gita/],
  ['/gita/2', /Chapter 2/i],
  ['/japa', /108/],
  ['/sing/ganesh-aarti', /जय गणेश/],
  ['/greet/diwali', /Warm wishes on Diwali/],
  ['/greet/pitru-paksha', /not/i],
  ['/feel/courage', /Afraid/],
  ['/story/vrat-karwa-chauth', /Veeravati/],
  ['/calendar', /January|December/],
  ['/settings', /Language/],
  ['/credits', /Photo/i],
  ['/privacy', /Privacy/],
  ['/story/does-not-exist', /not/i],
  ['/gita/99', /not/i],
])('%s opens', async (url, text) => {
  await open(url);
  await see(text);
});

test('searching with another spelling opens the right page', async () => {
  await open('/search');
  await fireEvent.changeText(await screen.findByLabelText(/Search/), 'laxmi');
  await fireEvent.press((await screen.findAllByText('Lakshmi'))[0]!);
  await see(getDeity('lakshmi')!.body[0][0]!);
});

test('changing the mantra keeps the first count, and a goal can be set', async () => {
  await open('/japa');
  await fireEvent.press(await screen.findByLabelText(/Count one/));
  await fireEvent.press(screen.getByLabelText(/Count one/));
  await fireEvent.press(screen.getByLabelText('Change mantra'));
  await fireEvent.press(screen.getByLabelText('हरे कृष्ण महामंत्र'));
  await screen.findByLabelText(/0 so far today/);
  await fireEvent.press(screen.getByLabelText('Change mantra'));
  await fireEvent.press(screen.getByLabelText('ॐ नमः शिवाय'));
  await screen.findByLabelText(/2 so far today/);
  await fireEvent.press(screen.getByLabelText('Set a goal'));
  await fireEvent.press(screen.getByLabelText('Malas each day: 11'));
  await fireEvent.press(screen.getByLabelText('For how many days: 40'));
  await fireEvent.press(screen.getByLabelText('Begin'));
  await see('11 malas a day, 0 of 40 days done');
});

test('reminders are offered after the first practice, and only once', async () => {
  await open('/');
  await fireEvent.press(await screen.findByLabelText('Light a diya, mark as done'));
  await fireEvent.press(await screen.findByLabelText('Not now'));
  await waitFor(() => expect(screen.queryByText('A good beginning')).toBeNull());
});

test.each([
  ['/ask', 'Your question'],
  ['/greet/diwali', 'Your name on the card'],
])('on Android the keyboard does not cover the text box on %s', async (url, label) => {
  const os = jest.replaceProperty(Platform, 'OS', 'android');
  try {
    await open(url, { aiConsent: true });
    const input = await screen.findByLabelText(label);
    const padding = () => {
      for (let v = input.parent; v; v = v.parent) {
        const style = StyleSheet.flatten(v.props.style) as { paddingBottom?: number } | undefined;
        if (v.props.onLayout && style?.paddingBottom !== undefined) return { view: v, bottom: style.paddingBottom };
      }
      return null;
    };
    await fireEvent(padding()!.view, 'layout', { persist() {}, nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 730 } } });
    expect(padding()!.bottom).toBe(0);
    await act(async () => void DeviceEventEmitter.emit('keyboardDidShow', { duration: 0, easing: 'keyboard', endCoordinates: { screenX: 0, screenY: 500, width: 400, height: 276 } }));
    expect(padding()!.bottom).toBe(230);
    await act(async () => void DeviceEventEmitter.emit('keyboardDidHide', { endCoordinates: { screenX: 0, screenY: 800, width: 400, height: 0 } }));
    expect(padding()!.bottom).toBe(0);
  } finally {
    os.restore();
  }
});
