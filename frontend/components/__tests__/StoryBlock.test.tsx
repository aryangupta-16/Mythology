import { render, fireEvent } from '@testing-library/react-native';
import StoryBlock from '@/components/detail-blocks/StoryBlock';
import type { Node } from '@/graphql/types';

const router = jest.requireMock('expo-router') as { __router: { push: jest.Mock } };

const story: Node = {
  id: 's', slug: 'death-of-kamsa', nodeType: 'story',
  title: 'The Death of Kamsa', subtitle: null, summary: null,
  story: {
    body: 'Krishna overthrew Kamsa in the arena and restored Ugrasena to the throne.',
    sequenceNumber: null,
    sourceText: { id: 't', slug: 'mahabharata', nodeType: 'text', title: 'Mahabharata', subtitle: null, summary: null },
  },
  deity: null, festival: null, practice: null, concept: null, text: null, verse: null, temple: null,
  related: [],
};

it('offers the immersive reader for stories with a body', async () => {
  const { getByText } = await render(<StoryBlock node={story} />);
  fireEvent.press(getByText('Read the story'));
  expect(router.__router.push).toHaveBeenCalledWith({
    pathname: '/story/[slug]',
    params: { slug: 'death-of-kamsa' },
  });
});

it('hides the reader call-to-action for stories without a body', async () => {
  const empty = { ...story, story: { ...story.story!, body: null } };
  const { queryByText } = await render(<StoryBlock node={empty} />);
  expect(queryByText('Read the story')).toBeNull();
  expect(queryByText('Krishna overthrew Kamsa in the arena and restored Ugrasena to the throne.')).toBeNull();
});