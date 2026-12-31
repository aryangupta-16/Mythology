import * as Sharing from 'expo-sharing';
import type { RefObject } from 'react';
import { Platform, Share, type View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import type { Lang } from './store';

/** Opens once the app is on Google Play. */
export const APP_LINK = 'https://play.google.com/store/apps/details?id=com.punyakatha.app';

const signed = (text: string, lang: Lang) => `${text}\n\n${lang === 'hi' ? 'पुण्यकथा ऐप से' : 'From the Punyakatha app'}\n${APP_LINK}`;

export async function shareText(text: string, lang: Lang): Promise<void> {
  await Share.share({ message: signed(text, lang) }).catch(() => {});
}

/** Shares a view as a picture, or its words where pictures cannot be shared. */
export async function shareCard(card: RefObject<View | null>, title: string, text: string, lang: Lang): Promise<void> {
  try {
    if (Platform.OS !== 'web' && (await Sharing.isAvailableAsync())) {
      const uri = await captureRef(card, { format: 'png', quality: 1 });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: title });
      return;
    }
  } catch {
    // Fall through to sharing as text.
  }
  await shareText(text, lang);
}
