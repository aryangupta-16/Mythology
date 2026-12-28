import { render } from '@testing-library/react-native';
import TempleBlock from '@/components/detail-blocks/TempleBlock';
import type { Node } from '@/graphql/types';

const kashi: Node = {
  id: 't', slug: 'kashi-vishwanath', nodeType: 'temple',
  title: 'Kashi Vishwanath', subtitle: null, summary: null,
  temple: {
    location: 'Varanasi, Uttar Pradesh',
    description: 'The Jyotirlinga of light at the ghats of the Ganga; the holiest Shaiva shrine of Varanasi.',
    templeType: 'Jyotirlinga',
  },
  deity: null, story: null, festival: null, practice: null, concept: null, text: null, verse: null,
  related: [],
};

it('renders the sacred-site section with type chip, location and description', async () => {
  const { getByText } = await render(<TempleBlock node={kashi} />);

  expect(getByText('About this sacred site')).toBeTruthy();
  expect(getByText('Jyotirlinga')).toBeTruthy();
  expect(getByText('Location')).toBeTruthy();
  expect(getByText('Varanasi, Uttar Pradesh')).toBeTruthy();
  expect(getByText('Description')).toBeTruthy();
  expect(getByText(/holiest Shaiva shrine/)).toBeTruthy();
});

it('renders nothing when the node is not a temple', async () => {
  const notTemple: Node = { ...kashi, nodeType: 'deity', temple: null };
  const { queryByText } = await render(<TempleBlock node={notTemple} />);
  expect(queryByText('About this sacred site')).toBeNull();
});

it('omits the fields that have no data', async () => {
  const partial: Node = { ...kashi, temple: { location: null, description: null, templeType: null } };
  const { queryByText, getByText } = await render(<TempleBlock node={partial} />);

  expect(getByText('About this sacred site')).toBeTruthy();
  expect(queryByText('Location')).toBeNull();
  expect(queryByText('Description')).toBeNull();
  expect(queryByText('Jyotirlinga')).toBeNull();
});