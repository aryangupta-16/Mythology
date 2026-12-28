import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import NodeImage from '@/components/NodeImage';

it('renders children via the mythic fallback when no artwork exists yet', async () => {
  const { getByText } = await render(<NodeImage slug="ganesha" type="deity" variant="hero"><Text>hello</Text></NodeImage>);
  expect(getByText('hello')).toBeTruthy();
});

it('renders children for card variant too', async () => {
  const { getByText } = await render(<NodeImage type="story" variant="card"><Text>story art</Text></NodeImage>);
  expect(getByText('story art')).toBeTruthy();
});