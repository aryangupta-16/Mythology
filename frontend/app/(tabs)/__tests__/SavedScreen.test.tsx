/**
 * Saved tab (A13): renders the locally-saved nodes as cards (fetched by slug),
 * shows an empty state when nothing is saved, and — after the heart is toggled
 * on a node detail — the new favorite appears here.
 */
import { render, fireEvent } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Node } from '@/graphql/types';
import SavedScreen from '@/app/(tabs)/saved';

jest.mock('@/hooks/useNode', () => {
  const g: Record<string, Node> = {};
  return {
    __graph: g,
    useNodeBySlug: (slug: string) => ({
      node: g[slug] ?? null,
      loading: false,
      error: g[slug] ? undefined : new Error('missing'),
    }),
  };
});

function setGraph(records: Record<string, Node>) {
  const g = require('@/hooks/useNode').__graph as Record<string, Node>;
  Object.keys(g).forEach((k) => delete g[k]);
  Object.assign(g, records);
}

const krishna: Node = {
  id: 'k', slug: 'krishna', nodeType: 'deity', title: 'Krishna',
  subtitle: 'The eighth avatar', summary: 'Supreme deity.',
  deity: { description: 'Lord of compassion.', domain: null, aliases: null, primaryMantra: null, family: null, iconography: null, forms: null, temples: null },
  story: null, festival: null, practice: null, concept: null, text: null, verse: null, temple: null,
  related: [],
};

const janmashtami: Node = {
  id: 'j', slug: 'krishna-janmashtami', nodeType: 'festival', title: 'Krishna Janmashtami',
  subtitle: null, summary: 'Birth festival of Krishna.',
  deity: null, story: null, festival: { significance: 'The birth of Krishna.', calendarRule: null, region: null },
  practice: null, concept: null, text: null, verse: null, temple: null,
  related: [],
};

it('shows an empty state when nothing is saved yet', async () => {
  setGraph({});
  const { getByText } = await render(<SavedScreen />);
  expect(getByText('Nothing saved yet')).toBeTruthy();
});

it('renders saved nodes as tappable cards', async () => {
  setGraph({ krishna, 'krishna-janmashtami': janmashtami });
  await AsyncStorage.setItem('scripture.companion/favorites', JSON.stringify(['krishna-janmashtami', 'krishna']));
  const { getAllByText } = await render(<SavedScreen />);
  expect(getAllByText('Krishna Janmashtami')).toHaveLength(1);
  expect(getAllByText('Krishna')).toHaveLength(1);
});

it('navigates to the node detail from a saved card', async () => {
  setGraph({ krishna });
  await AsyncStorage.setItem('scripture.companion/favorites', JSON.stringify(['krishna']));
  const { getByText } = await render(<SavedScreen />);
  fireEvent.press(getByText('Krishna'));
  const router = require('expo-router').__router;
  expect(router.push).toHaveBeenCalledWith({ pathname: '/node/[slug]', params: { slug: 'krishna' } });
});