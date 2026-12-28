/**
 * Settings modal (A19): explains where data lives (no accounts, server-backed
 * chat history, local bookmarks).
 */
import { render } from '@testing-library/react-native';
import SettingsModal from '@/app/settings';

it('renders the privacy/info rows', async () => {
  const { getByText } = await render(<SettingsModal />);
  expect(getByText('No account needed')).toBeTruthy();
  expect(getByText('Chat history on the server')).toBeTruthy();
  expect(getByText('Saved content is local')).toBeTruthy();
});

it('closes back to where it came from', async () => {
  const { getByLabelText } = await render(<SettingsModal />);
  const { fireEvent } = require('@testing-library/react-native');
  fireEvent.press(getByLabelText('Close settings'));
  const router = require('expo-router').__router;
  expect(router.back).toHaveBeenCalled();
});