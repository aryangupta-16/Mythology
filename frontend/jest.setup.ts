// Jest setup: mock native modules that the components under test touch.

jest.mock('expo-router', () => {
  const React = require('react');
  const { Text } = require('react-native');
  const push = jest.fn();
  const router = { push, replace: jest.fn(), back: jest.fn(), navigate: jest.fn(), setParams: jest.fn() };
  const params: Record<string, string> = { slug: 'krishna' };
  return {
    __router: router,
    __params: params,
    useRouter: () => router,
    useLocalSearchParams: () => params,
    Link: ({ children, href, asChild }: any) => {
      if (asChild) {
        const child = React.Children.only(children);
        return React.cloneElement(child, {
          onPress: () => push(href),
        });
      }
      return React.createElement(Text, { onPress: () => push(href) }, children);
    },
    Stack: { Screen: () => React.createElement(React.Fragment) },
    Tabs: ({ children }: any) => React.createElement(React.Fragment, null, children),
  };
});

// @expo/vector-icons pulls in expo-font which isn't available under jest; render
// a lightweight stub so components using icon imports still render.
jest.mock('@expo/vector-icons/Ionicons', () => {
  const React = require('react');
  return (props: any) => React.createElement('Text', { testID: 'ionicon' }, props?.name ?? '');
});

// expo-speech (text-to-speech) is a native module; stub the calls the
// AudioPlayer component drives so component tests can assert on the mock.
jest.mock('expo-speech', () => {
  const speak = jest.fn();
  const stop = jest.fn();
  const pause = jest.fn();
  const resume = jest.fn();
  const isSpeakingAsync = jest.fn().mockResolvedValue(false);
  return {
    __mock: { speak, stop, pause, resume, isSpeakingAsync },
    speak,
    stop,
    pause,
    resume,
    isSpeakingAsync,
  };
});

// expo-haptics is native too; make all feedback methods no-op promises.
jest.mock('expo-haptics', () => {
  const selectionAsync = jest.fn().mockResolvedValue(undefined);
  const impactAsync = jest.fn().mockResolvedValue(undefined);
  const notificationAsync = jest.fn().mockResolvedValue(undefined);
  return {
    __mock: { selectionAsync, impactAsync, notificationAsync },
    selectionAsync,
    impactAsync,
    notificationAsync,
    ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy', Rigid: 'rigid', Soft: 'soft' },
    NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
  };
});

// @react-native-async-storage/async-storage has a native backing and no
// automatic jest mock; provide an in-memory one for code paths that persist
// (reading progress, chat conversation id).
jest.mock('@react-native-async-storage/async-storage', () => {
  const mockStore: Record<string, string> = {};
  return {
    __mockStore: mockStore,
    getItem: jest.fn(async (key: string) => (key in mockStore ? mockStore[key] : null)),
    setItem: jest.fn(async (key: string, value: string) => {
      mockStore[key] = value;
    }),
    removeItem: jest.fn(async (key: string) => {
      delete mockStore[key];
    }),
    clear: jest.fn(async () => {
      for (const key of Object.keys(mockStore)) delete mockStore[key];
    }),
  };
});
