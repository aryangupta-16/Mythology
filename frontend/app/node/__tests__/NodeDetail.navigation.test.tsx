/**
 * The single most important Phase 4 test: proves the interconnected browsing
 * experience works in the actual app UI — that this node's Related section
 * offers the connected content, and that opening one navigates to and renders
 * that related node via the same shared detail template (recursion).
 *
 * Apollo useQuery is mocked to serve a small in-memory graph keyed by slug, so
 * "opening" a related node really resolves its own content — mirroring what
 * the backend returns through the `related` field. Expo Router's
 * useLocalSearchParams is mocked with a mutable slug we set to simulate the
 * navigation push to a related node.
 */
import { render, fireEvent } from '@testing-library/react-native';
import type { Node } from '@/graphql/types';
import NodeDetail from '@/app/node/[slug]';

// The mocked useNode module keeps one graph object; tests mutate it.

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

jest.mock('@apollo/client', () => {
  const React = require('react');
  return {
    gql: () => ({} as any),
    useQuery: () => ({ data: null, loading: false, error: null }),
    ApolloProvider: ({ children }: any) => React.createElement(React.Fragment, null, children),
    InMemoryCache: class {},
  };
});

const krishna: Node = {
  id: 'k', slug: 'krishna', nodeType: 'deity', title: 'Krishna',
  subtitle: 'The eighth avatar', summary: 'Supreme deity.',
  deity: {
    description: 'Krishna is the lord of compassion.', domain: 'Compassion', aliases: ['Govinda'], primaryMantra: 'Om Namo Bhagavate Vasudevaya',
    family: null, iconography: null, forms: null, temples: null,
  },
  story: null, festival: null, practice: null, concept: null, text: null, verse: null, temple: null,
  related: [
    {
      relationLabel: 'associated_deity',
      direction: 'target_of',
      node: {
        id: 'j', slug: 'krishna-janmashtami', nodeType: 'festival', title: 'Krishna Janmashtami',
        subtitle: null, summary: 'Birth festival of Krishna.',
      },
    },
  ],
};

const janmashtami: Node = {
  id: 'j', slug: 'krishna-janmashtami', nodeType: 'festival', title: 'Krishna Janmashtami',
  subtitle: null, summary: 'Birth festival of Krishna.',
  deity: null, story: null, festival: { significance: 'Celebrates the birth of Krishna.', calendarRule: 'Midnight, Bhadrapada', region: 'Braj' },
  practice: null, concept: null, text: null, verse: null, temple: null,
  related: [
    {
      relationLabel: 'associated_deity',
      direction: 'source_of',
      node: { id: 'k', slug: 'krishna', nodeType: 'deity', title: 'Krishna', subtitle: null, summary: null },
    },
  ],
};

function setGraph(records: Record<string, Node>) {
  const g = require('@/hooks/useNode').__graph;
  Object.keys(g).forEach((k) => delete g[k]);
  Object.assign(g, records);
}

function setSlug(slug: string) {
  const expoRouter = require('expo-router');
  expoRouter.__params.slug = slug;
}

async function renderNode(slug: string) {
  setSlug(slug);
  return render(<NodeDetail />);
}

it('renders the deity detail and shows its related festival card', async () => {
  setGraph({ krishna });
  const { getByText } = await renderNode('krishna');
  expect(getByText('Krishna')).toBeTruthy();
  expect(getByText('Krishna is the lord of compassion.')).toBeTruthy();
  // Related section surfaces the connected festival
  expect(getByText('Krishna Janmashtami')).toBeTruthy();
  expect(getByText('associated_deity')).toBeTruthy();
});

it('tapping a related card navigates to that node', async () => {
  setGraph({ krishna });
  const expoRouter = require('expo-router');
  expoRouter.__router.push.mockClear();

  const { getByText } = await renderNode('krishna');
  await fireEvent.press(getByText('Krishna Janmashtami'));

  expect(expoRouter.__router.push).toHaveBeenCalledWith(
    expect.objectContaining({ pathname: '/node/[slug]', params: { slug: 'krishna-janmashtami' } }),
  );
});

it('the related node loads its own content through the same template', async () => {
  // A real navigation pushes /node/krishna-janmashtami; we set the mocked slug
  // to that destination and re-render, proving the shared template resolves it.
  setGraph({ krishna, 'krishna-janmashtami': janmashtami });
  const { getByText } = await renderNode('krishna-janmashtami');
  expect(getByText('Celebrates the birth of Krishna.')).toBeTruthy();
  expect(getByText('Krishna Janmashtami')).toBeTruthy();
  // and its own Related section loops back to Krishna
  expect(getByText('Krishna')).toBeTruthy();
});

it('shows the not-found state for an unknown slug', async () => {
  setGraph({});
  const { getByText } = await renderNode('nope');
  expect(getByText(/couldn.t load this content/i)).toBeTruthy();
});
