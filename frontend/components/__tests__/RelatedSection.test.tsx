import { render } from '@testing-library/react-native';
import RelatedSection from '@/components/RelatedSection';
import type { Node } from '@/graphql/types';

const baseNode = {
  id: '1',
  slug: 'krishna-janmashtami',
  nodeType: 'festival' as const,
  title: 'Krishna Janmashtami',
  subtitle: null,
  summary: 'Birth festival of Krishna.',
  temple: null,
} as Node;

it('renders a card for each related node with its relation label', async () => {
  const node: Node = {
    ...baseNode,
    related: [
      {
        relationLabel: 'associated_deity',
        direction: 'source_of',
        node: {
          id: 'k', slug: 'krishna', nodeType: 'deity', title: 'Krishna',
          subtitle: null, summary: 'Supreme deity',
        },
      },
      {
        relationLabel: 'origin_story',
        direction: 'source_of',
        node: {
          id: 's', slug: 'birth-in-mathura-prison', nodeType: 'story', title: 'The Birth in Mathura Prison',
          subtitle: null, summary: null,
        },
      },
    ],
  };

  const { getByText } = await render(<RelatedSection node={node} />);
  expect(getByText('Krishna')).toBeTruthy();
  expect(getByText('The Birth in Mathura Prison')).toBeTruthy();
  expect(getByText('associated_deity')).toBeTruthy();
  expect(getByText('origin_story')).toBeTruthy();
});

it('renders an empty state when there is no related content', async () => {
  const node: Node = { ...baseNode, related: [] };
  const { getByText } = await render(<RelatedSection node={node} />);
  expect(getByText(/No related content/)).toBeTruthy();
});
