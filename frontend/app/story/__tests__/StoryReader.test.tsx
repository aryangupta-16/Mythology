/**
 * Story Reader (Phase 2) tests: the immersive reader renders the story in
 * editorial serif prose with reading meta and a source chip, and its
 * continue-reading chain navigates to the next story in the same source text.
 */
import { render, fireEvent } from '@testing-library/react-native';
import type { Node } from '@/graphql/types';
import type { StoryLibraryEntry } from '@/graphql/queries';
import StoryReader from '@/app/story/[slug]';

const ramayanaCore = { id: 't1', slug: 'ramayana', nodeType: 'text' as const, title: 'Ramayana', subtitle: null, summary: null };

const ramaStory: Node = {
  id: 's1', slug: 'return-to-ayodhya', nodeType: 'story',
  title: 'Return to Ayodhya', subtitle: 'The final homecoming', summary: 'Rama returns to a city of lights.',
  story: {
    body: 'Rama returned to Ayodhya after fourteen years of exile. The city lit every lamp in welcome.\n\nThe coronation began at dawn.',
    sequenceNumber: null,
    sourceText: ramayanaCore,
  },
  deity: null, festival: null, practice: null, concept: null, text: null, verse: null, temple: null,
  related: [],
};

const mathuraStory: StoryLibraryEntry = {
  id: 's2', slug: 'birth-in-mathura-prison', nodeType: 'story',
  title: 'The Birth in Mathura Prison', subtitle: null, summary: null,
  story: { sourceText: { id: 't0', slug: 'bhagavata-purana', nodeType: 'text', title: 'Bhagavata Purana', subtitle: null, summary: null } },
};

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

jest.mock('@/hooks/useStoryLibrary', () => {
  return {
    __entries: [] as StoryLibraryEntry[],
    useStoryLibrary: () => {
      const entries = require('@/hooks/useStoryLibrary').__entries as StoryLibraryEntry[];
      return {
        entries,
        loading: false,
        indexOf: (slug: string | undefined) => entries.findIndex((e) => e.slug === slug),
      };
    },
  };
});

jest.mock('@/hooks/useReadingProgress', () => ({
  useReadingProgress: () => ({ savedOffset: null, record: jest.fn() }),
}));

function setGraph(records: Record<string, Node>) {
  const g = require('@/hooks/useNode').__graph as Record<string, Node>;
  Object.keys(g).forEach((k) => delete g[k]);
  Object.assign(g, records);
}

function setEntries(entries: StoryLibraryEntry[]) {
  const lib = require('@/hooks/useStoryLibrary').__entries as StoryLibraryEntry[];
  lib.splice(0, lib.length, ...entries);
}

function setSlug(slug: string) {
  require('expo-router').__params.slug = slug;
}

async function renderStory(slug: string) {
  setSlug(slug);
  return render(<StoryReader />);
}

it('renders the story in prose with reading meta and a source chip', async () => {
  setGraph({ 'return-to-ayodhya': ramaStory });
  setEntries([]);
  const { getByText } = await renderStory('return-to-ayodhya');

  expect(getByText('Return to Ayodhya')).toBeTruthy();
  expect(getByText('Story')).toBeTruthy();
  expect(getByText('Rama returned to Ayodhya after fourteen years of exile. The city lit every lamp in welcome.')).toBeTruthy();
  expect(getByText('The coronation began at dawn.')).toBeTruthy();
  expect(getByText(/\d+ words/)).toBeTruthy();
});

it('links the source text chip back to the source text node', async () => {
  setGraph({ 'return-to-ayodhya': ramaStory });
  setEntries([]);
  const { getByText } = await renderStory('return-to-ayodhya');

  fireEvent.press(getByText('Ramayana'));
  const router = require('expo-router').__router;
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/node/[slug]',
    params: { slug: 'ramayana' },
  });
});

it('navigates to the next story in the reading chain', async () => {
  setGraph({ 'return-to-ayodhya': ramaStory });
  setEntries([
    { ...ramaStory, story: { sourceText: ramayanaCore } },
    mathuraStory,
  ]);
  const { getByText } = await renderStory('return-to-ayodhya');

  expect(getByText('Next story')).toBeTruthy();
  fireEvent.press(getByText('The Birth in Mathura Prison'));
  const router = require('expo-router').__router;
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/story/[slug]',
    params: { slug: 'birth-in-mathura-prison' },
  });
});

it('links back to the story library', async () => {
  setGraph({ 'return-to-ayodhya': ramaStory });
  setEntries([]);
  const { getByText } = await renderStory('return-to-ayodhya');

  fireEvent.press(getByText('All stories'));
  const router = require('expo-router').__router;
  expect(router.push).toHaveBeenCalledWith({
    pathname: '/browse/[type]',
    params: { type: 'story' },
  });
});