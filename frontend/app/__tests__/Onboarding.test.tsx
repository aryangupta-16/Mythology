/**
 * Onboarding (A5): the first-launch screen explains the app and confirms the
 * device is marked as onboarded before handing off to the browse tab.
 */
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import OnboardingModal from '@/app/onboarding';

it('renders the pitch and gets the user started', async () => {
  const { getByText } = await render(<OnboardingModal />);
  expect(getByText('Meet the tradition, honestly')).toBeTruthy();
  expect(getByText('Get started')).toBeTruthy();

  fireEvent.press(getByText('Get started'));
  const router = require('expo-router').__router;
  await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/'));
  expect(await AsyncStorage.getItem('scripture.companion/onboarded')).toBe('1');
});