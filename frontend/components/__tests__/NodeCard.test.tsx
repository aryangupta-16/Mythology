import { render } from '@testing-library/react-native';
import NodeCard from '@/components/NodeCard';

const node = {
  id: '1',
  slug: 'krishna',
  nodeType: 'deity' as const,
  title: 'Krishna',
  subtitle: 'The eighth avatar of Vishnu',
  summary: 'Central deity in several bhakti traditions.',
};

it('renders title, subtitle and summary', async () => {
  const { getByText } = await render(<NodeCard node={node} />);
  expect(getByText('Krishna')).toBeTruthy();
  expect(getByText('The eighth avatar of Vishnu')).toBeTruthy();
  expect(getByText('Central deity in several bhakti traditions.')).toBeTruthy();
});

it('omits the type label by default (type-scoped lists already say it)', async () => {
  const { queryByText } = await render(<NodeCard node={node} />);
  expect(queryByText('deity')).toBeNull();
});

it('shows the type label when showType is set (cross-type surfaces)', async () => {
  const { getByText } = await render(<NodeCard node={node} showType />);
  expect(getByText('deity')).toBeTruthy();
});

it('renders an optional badge label', async () => {
  const { getByText } = await render(<NodeCard node={node} badgeLabel="associated_deity" />);
  expect(getByText('associated_deity')).toBeTruthy();
});

it('omits the summary when not present', async () => {
  const minimal = { id: '2', slug: 'x', nodeType: 'story' as const, title: 'X', subtitle: null, summary: null };
  const { queryByText } = await render(<NodeCard node={minimal} />);
  expect(queryByText('Central deity in several bhakti traditions.')).toBeNull();
});