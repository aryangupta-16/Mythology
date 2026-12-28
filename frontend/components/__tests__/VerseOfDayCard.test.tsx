import { fireEvent, render } from '@testing-library/react-native';
import VerseOfDayCard from '@/components/VerseOfDayCard';
import type { DailyFeature } from '@/graphql/types';

const routerMock = jest.requireMock('expo-router') as { __router: { push: jest.Mock } };

const daily = {
  date: '2026-09-08',
  verse: {
    id: 'v1',
    slug: 'gita-2-47',
    nodeType: 'verse',
    title: 'Bhagavad Gita 2.47',
    subtitle: null,
    summary: null,
    verse: {
      unitType: 'verse',
      sequenceNumber: 1,
      textContent: 'कर्मण्येवाधिकारस्ते',
      translation: 'Your business is with action alone.',
      text: { id: 't1', slug: 'bhagavad-gita', nodeType: 'text', title: 'Bhagavad Gita', subtitle: null, summary: null },
      commentary: null,
      sourceAttribution: null,
      parent: null,
    },
  },
  mantra: {
    mantra: 'Om Namo Narayanaya',
    node: { id: 'd1', slug: 'vishnu', nodeType: 'deity', title: 'Vishnu', subtitle: null, summary: null },
  },
} as DailyFeature;

describe('VerseOfDayCard', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders the verse, attribution, and mantra of the day', async () => {
    const { getByText } = await render(<VerseOfDayCard daily={daily} />);
    expect(getByText('Verse of the day')).toBeTruthy();
    expect(getByText('Your business is with action alone.')).toBeTruthy();
    expect(getByText('— Bhagavad Gita')).toBeTruthy();
    expect(getByText('Mantra of the day')).toBeTruthy();
    expect(getByText('Om Namo Narayanaya')).toBeTruthy();
    expect(getByText('— Vishnu')).toBeTruthy();
  });

  it('adds a Sanskrit audio control when the original is present', async () => {
    const { getByText, findByText } = await render(<VerseOfDayCard daily={daily} />);
    fireEvent.press(getByText('Hear it in Sanskrit'));
    expect(await findByText('Stop speech')).toBeTruthy();
  });

  it('navigates to the verse node when the verse is pressed', async () => {
    const { getByText } = await render(<VerseOfDayCard daily={daily} />);
    fireEvent.press(getByText('Your business is with action alone.'));
    expect(routerMock.__router.push).toHaveBeenCalledWith({
      pathname: '/node/[slug]',
      params: { slug: 'gita-2-47' },
    });
  });
});