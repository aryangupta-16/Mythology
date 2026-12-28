import { fireEvent, render } from '@testing-library/react-native';
import FollowUpChips from '@/components/chat/FollowUpChips';

it('renders nothing when there are no suggestions', async () => {
  const { queryByText } = await render(
    <FollowUpChips suggestions={[]} onSelect={jest.fn()} />,
  );
  expect(queryByText('Keep going')).toBeNull();
});

it('renders the suggestions and reports the tapped one', async () => {
  const onSelect = jest.fn();
  const { getByText } = await render(
    <FollowUpChips suggestions={['Tell me more about Krishna', 'What is karma?']} onSelect={onSelect} />,
  );
  expect(getByText('Keep going')).toBeTruthy();
  fireEvent.press(getByText('Tell me more about Krishna'));
  expect(onSelect).toHaveBeenCalledWith('Tell me more about Krishna');
});