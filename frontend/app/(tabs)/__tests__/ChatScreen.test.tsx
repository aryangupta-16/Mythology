/**
 * Chat streaming (A7) regression: after a stream settles — success or abort —
 * the UI must leave the streaming state, i.e. the "Stop" button disappears so
 * the composer is usable again. (Previously streamingIdRef was never reset, so
 * isStreaming stayed true forever after the first message.)
 */
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import ChatScreen from '@/app/(tabs)/chat';

jest.mock('@/api/chat', () => {
  return {
    streamChat: jest.fn(),
    regenerateAnswer: jest.fn(),
    deleteConversation: jest.fn().mockResolvedValue(undefined),
    getConversation: jest.fn(),
    ApiError: class extends Error {
      status: number;
      constructor(status?: number) {
        super('api error');
        this.status = status ?? 0;
      }
    },
    TimeoutError: class extends Error {
      constructor() {
        super('timeout');
      }
    },
    __streamChat: jest.fn(),
  };
});
jest.mock('@/hooks/useDeviceId', () => ({ useDeviceId: () => ({ deviceId: 'test-device' }) }));
jest.mock('@/hooks/useConversationId', () => ({
  useConversationId: () => ({
    conversationId: 'conv-123',
    ready: true,
    setConversationId: jest.fn(),
    reset: jest.fn(),
  }),
}));
jest.mock('@tanstack/react-query', () => ({
  useQuery: () => ({
    data: undefined,
    error: null,
    isLoading: false,
    isRefetching: false,
    dataUpdatedAt: 0,
    isError: false,
    refetch: jest.fn(),
  }),
}));

import { streamChat, regenerateAnswer } from '@/api/chat';

const mockedStreamChat = streamChat as unknown as jest.Mock;
const mockedRegenerateAnswer = regenerateAnswer as unknown as jest.Mock;

interface CapturedCall {
  onDelta: (delta: string) => void;
  cancel: jest.Mock;
  resolve: (value: unknown) => void;
  reject: (err: unknown) => void;
}

function captureNextCall(): CapturedCall {
  let bResolve: (v: unknown) => void = () => {};
  let bReject: (e: unknown) => void = () => {};
  const promise = new Promise((res, rej) => {
    bResolve = res;
    bReject = rej;
  });
  const cancel = jest.fn();
  mockedStreamChat.mockImplementationOnce((_t, _c, _d, onDelta) => {
    return { promise, cancel };
  });
  return { onDelta: () => {}, cancel, resolve: bResolve, reject: bReject };
}

const streamResult = {
  conversation_id: 'conv-123',
  message: 'Krishna is the eighth avatar of Vishnu, beloved as the divine cowherd and charioteer.',
  grounded: true,
  citations: [],
};

it('leaves streaming state after a stream completes (Stop button disappears)', async () => {
  const call = captureNextCall();
  const { getByText, queryByText } = await render(<ChatScreen />);

  await fireEvent.press(getByText('Who is Krishna?'));
  expect(getByText('Stop').parent).toBeTruthy();

  await act(async () => call.resolve(streamResult));
  await waitFor(() => {
    expect(queryByText('Stop')).toBeNull();
  });
  expect(getByText(/eighth avatar of Vishnu/)).toBeTruthy();
});

it('leaves streaming state when the user stops the stream', async () => {
  const call = captureNextCall();
  const { getByText, queryByText } = await render(<ChatScreen />);

  await fireEvent.press(getByText('Who is Krishna?'));
  expect(getByText('Stop')).toBeTruthy();

  fireEvent.press(getByText('Stop'));
  expect(call.cancel).toHaveBeenCalled();
  await waitFor(() => {
    expect(queryByText('Stop')).toBeNull();
  });
});