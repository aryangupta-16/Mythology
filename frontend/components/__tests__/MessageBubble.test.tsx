import { Animated } from 'react-native';
import { fireEvent, render } from '@testing-library/react-native';
import MessageBubble from '@/components/chat/MessageBubble';

// MessageBubble springs itself in on mount; run that spring to completion so a
// still-animated bubble from one test never overlaps the next test's act().
jest.spyOn(Animated, 'spring').mockImplementation(() => ({
  start: (cb?: (r: { finished: boolean }) => void) => cb?.({ finished: true }),
  stop: () => {},
  reset: () => {},
} as unknown as Animated.CompositeAnimation));

it('renders a user message on the right with no grounding tag', async () => {
  const { getByText, queryByText } = await render(
    <MessageBubble role="user" content="What is Janmashtami?" />,
  );
  expect(getByText('What is Janmashtami?')).toBeTruthy();
  expect(queryByText('App content')).toBeNull();
  expect(queryByText('General knowledge')).toBeNull();
});

it('renders an assistant answer with no grounding tag or citation markers', async () => {
  const { getByText, queryByText } = await render(
    <MessageBubble role="assistant" content="Commemorates Krishna's birth." />,
  );
  expect(getByText("Commemorates Krishna's birth.")).toBeTruthy();
  expect(queryByText('App content')).toBeNull();
  expect(queryByText('General knowledge')).toBeNull();
});

it('shows a retry affordance when onRetry is provided and reactivates on tap', async () => {
  const onRetry = jest.fn();
  const { getByText } = await render(
    <MessageBubble role="assistant" content="Could not reach the companion." onRetry={onRetry} />,
  );
  expect(getByText('Could not reach the companion.')).toBeTruthy();
  expect(getByText('Tap to retry')).toBeTruthy();
  fireEvent.press(getByText('Tap to retry'));
  expect(onRetry).toHaveBeenCalledTimes(1);
});

it('renders no retry affordance on a normal message', async () => {
  const { queryByText } = await render(
    <MessageBubble role="assistant" content="A calm answer." />,
  );
  expect(queryByText('Tap to retry')).toBeNull();
});

it('renders citation chips and routes taps to the node screen', async () => {
  const onCitationPress = jest.fn();
  const { getByText } = await render(
    <MessageBubble
      role="assistant"
      content="Commemorates Krishna's birth."
      citations={[
        { node_id: 'n1', slug: 'krishna', title: 'Krishna', node_type: 'deity' },
        { node_id: 'n2', slug: 'janmashtami', title: 'Janmashtami', node_type: 'festival' },
      ]}
      onCitationPress={onCitationPress}
    />,
  );
  expect(getByText('Krishna')).toBeTruthy();
  fireEvent.press(getByText('Janmashtami'));
  expect(onCitationPress).toHaveBeenCalledWith('janmashtami');
});

it('shows the regenerate action on the last assistant reply', async () => {
  const onRegenerate = jest.fn();
  const { getByText } = await render(
    <MessageBubble role="assistant" content="A full answer." onRegenerate={onRegenerate} />,
  );
  expect(getByText('Regenerate reply')).toBeTruthy();
  fireEvent.press(getByText('Regenerate reply'));
  expect(onRegenerate).toHaveBeenCalledTimes(1);
});

it('hides the regenerate action when not the last reply', async () => {
  const { queryByText } = await render(
    <MessageBubble role="assistant" content="A full answer." />,
  );
  expect(queryByText('Regenerate reply')).toBeNull();
});

it('switches the regenerate action to a spinner while regenerating', async () => {
  const { getByText, queryByText } = await render(
    <MessageBubble role="assistant" content="An answer." onRegenerate={jest.fn()} regenerating />,
  );
  expect(queryByText('Regenerate reply')).toBeNull();
  expect(getByText('Regenerating…')).toBeTruthy();
});