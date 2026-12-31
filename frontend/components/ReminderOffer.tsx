import { Platform, View } from 'react-native';
import { dayKey } from '@/lib/dates';
import { allowReminders } from '@/lib/reminders';
import { useApp, useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { Rise } from './motion';
import { Button, Card, T } from './ui';

/** Offered once, after the first practice is done, when a reminder has started to make sense. */
export function ReminderOffer({ now }: { now: Date }) {
  const { state, update } = useApp();
  const { t } = useText();
  const c = useTheme();
  const { remind, remindAsked, days } = state;
  const started = Object.values(days[dayKey(now)] ?? {}).some(Boolean);
  const any = remind.daily || remind.festivals || remind.ekadashi || remind.diya;
  if (Platform.OS === 'web' || remindAsked || any || !started) return null;

  const accept = async () => {
    const on = await allowReminders();
    update((s) => ({ remindAsked: true, remind: on ? { ...s.remind, daily: true, festivals: true } : s.remind }));
  };
  return (
    <Rise>
      <Card style={{ gap: 14, backgroundColor: c.highlight }}>
        <View style={{ gap: 4 }}>
          <T v="heading">{t('A good beginning', 'शुभ आरंभ')}</T>
          <T color={c.soft}>{t('Shall we send you a verse each morning, and a note the evening before a festival?', 'क्या हर सुबह एक श्लोक और पर्व की पिछली संध्या को एक सूचना भेजें?')}</T>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <Button label={t('Yes, remind me', 'हाँ, याद दिलाएँ')} onPress={() => void accept()} />
          <Button kind="quiet" label={t('Not now', 'अभी नहीं')} onPress={() => update(() => ({ remindAsked: true }))} />
        </View>
      </Card>
    </Rise>
  );
}
