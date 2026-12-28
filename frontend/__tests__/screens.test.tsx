import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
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
