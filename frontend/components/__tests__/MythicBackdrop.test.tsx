import { render } from '@testing-library/react-native';
import { Text } from 'react-native';
import MythicBackdrop from '@/components/MythicBackdrop';

it('renders children inside a mythic backdrop', async () => {
  const { getByText } = await render(
    <MythicBackdrop type="deity" motif="sunny">
      <Text>hello</Text>
    </MythicBackdrop>,
  );
  expect(getByText('hello')).toBeTruthy();
});

it('keeps rendering without a motif glyph', async () => {
  const { getByText } = await render(
    <MythicBackdrop type="story">
      <Text>story</Text>
    </MythicBackdrop>,
  );
  expect(getByText('story')).toBeTruthy();
});