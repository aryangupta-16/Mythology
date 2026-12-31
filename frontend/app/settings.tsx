import Constants from 'expo-constants';
import { useState, type ReactNode } from 'react';
import { Linking, Platform, View } from 'react-native';
import { Button, Card, Row, Rows, Screen, T, Tap } from '@/components/ui';
import { allowReminders } from '@/lib/reminders';
import { useApp, useText } from '@/lib/store';
import { radius, useTheme } from '@/lib/theme';

function Choice<K extends string | number>({ label, value, options, onChange }: { label: string; value: K; options: [K, string][]; onChange: (k: K) => void }) {
  const c = useTheme();
  return (
    <View style={{ gap: 10 }}>
      <T v="label">{label}</T>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', backgroundColor: c.fill, borderRadius: radius.m, padding: 4 }}>
        {options.map(([k, name]) => (
          <Tap key={k} role="radio" checked={k === value} label={name} onPress={() => onChange(k)} style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: k === value ? c.pill : 'transparent' }}>
            <T v="strong" size={15} color={k === value ? c.onPill : c.ink}>
              {name}
            </T>
          </Tap>
        ))}
      </View>
    </View>
  );
}

function Switch({ label, note, on, onPress }: { label: string; note: string; on: boolean; onPress: () => void }) {
  const c = useTheme();
  return (
    <Tap role="switch" checked={on} label={label} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, minHeight: 52 }}>
      <View style={{ flex: 1 }}>
        <T v="label">{label}</T>
        <T v="small" color={c.soft}>
          {note}
        </T>
      </View>
      <View style={{ width: 52, height: 32, borderRadius: 16, padding: 3, backgroundColor: on ? c.accent : c.pressed, alignItems: on ? 'flex-end' : 'flex-start' }}>
        <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: on && c.dark ? '#2E1640' : '#FFFFFF' }} />
      </View>
    </Tap>
  );
}

const Group = ({ children }: { children: ReactNode }) => <Card style={{ gap: 22 }}>{children}</Card>;

export default function Settings() {
  const { state, update, reset } = useApp();
  const { t } = useText();
  const c = useTheme();
  const [blocked, setBlocked] = useState(false);
  const [asking, setAsking] = useState(false);
  const { remind } = state;

  const toggle = async (key: 'daily' | 'festivals' | 'ekadashi' | 'diya') => {
    if (!remind[key] && !(await allowReminders())) return setBlocked(true);
    setBlocked(false);
    update((s) => ({ remind: { ...s.remind, [key]: !s.remind[key] } }));
  };

  return (
    <Screen back reading title={t('Settings', 'सेटिंग्स')}>
      <Group>
        <Choice label={t('Language', 'भाषा')} value={state.lang} options={[['hi', 'हिंदी'], ['en', 'English']]} onChange={(lang) => update(() => ({ lang }))} />
        <Choice label={t('Theme', 'थीम')} value={state.theme} options={[['system', t('Phone', 'फ़ोन जैसी')], ['light', t('Light', 'उजली')], ['dark', t('Dark', 'गहरी')]]} onChange={(theme) => update(() => ({ theme }))} />
        <Choice label={t('Text size for reading', 'पढ़ने के अक्षर')} value={state.textSize} options={[[0, t('Normal', 'सामान्य')], [1, t('Large', 'बड़े')], [2, t('Larger', 'और बड़े')]]} onChange={(textSize) => update(() => ({ textSize }))} />
        <T size={17 + state.textSize * 2.5} color={c.soft}>
          {t('Do your work with a full heart, and let the fruit go.', 'कर्म पूरे मन से करो और फल को छोड़ दो।')}
        </T>
      </Group>

      {Platform.OS === 'web' ? null : (
        <Group>
          <Switch label={t('A verse each morning', 'हर सुबह एक श्लोक')} note={t('One quiet notification a day', 'दिन में एक शांत सूचना')} on={remind.daily} onPress={() => void toggle('daily')} />
          {remind.daily ? <Choice label={t('Time', 'समय')} value={remind.hour} options={[[6, t('6 am', 'प्रातः 6')], [7, t('7 am', 'प्रातः 7')], [8, t('8 am', 'प्रातः 8')], [20, t('8 pm', 'रात 8')]]} onChange={(hour) => update((s) => ({ remind: { ...s.remind, hour } }))} /> : null}
          <Switch label={t('Festival reminders', 'पर्व स्मरण')} note={t('The evening before each festival', 'हर पर्व की पिछली संध्या')} on={remind.festivals} onPress={() => void toggle('festivals')} />
          <Switch label={t('Ekadashi reminders', 'एकादशी स्मरण')} note={t('The evening before each fast', 'हर व्रत की पिछली संध्या')} on={remind.ekadashi} onPress={() => void toggle('ekadashi')} />
          <Switch label={t('Evening diya', 'संध्या दीप')} note={t('Every day at 6:30 pm', 'प्रतिदिन संध्या 6:30 बजे')} on={remind.diya} onPress={() => void toggle('diya')} />
          {blocked ? (
            <View style={{ gap: 12, alignItems: 'flex-start' }}>
              <T color={c.danger}>{t('Notifications are turned off for this app in your phone settings.', 'फ़ोन की सेटिंग में इस ऐप की सूचनाएँ बंद हैं।')}</T>
              <Button kind="quiet" label={t('Open phone settings', 'फ़ोन सेटिंग खोलें')} onPress={() => void Linking.openSettings()} />
            </View>
          ) : null}
        </Group>
      )}

      <Rows>
        <Row first title={t('Privacy', 'गोपनीयता')} href="/privacy" />
        <Row title={t('Image credits', 'चित्र श्रेय')} href="/credits" />
      </Rows>

      <Card style={{ gap: 12, alignItems: 'flex-start' }}>
        <T v="label">{t('Delete my data', 'मेरा डेटा हटाएँ')}</T>
        <T v="small" color={c.soft}>
          {t('Removes saved items, reading progress, japa counts, reminders and past questions from this phone. This cannot be undone.', 'सहेजी चीज़ें, पढ़ने की प्रगति, जप गिनती, स्मरण और पुराने प्रश्न इस फ़ोन से हट जाएँगे। इसे वापस नहीं लाया जा सकता।')}
        </T>
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          {asking ? (
            <>
              <Button
                label={t('Yes, delete', 'हाँ, हटाएँ')}
                onPress={() => {
                  void reset();
                  setAsking(false);
                }}
              />
              <Button kind="quiet" label={t('Keep it', 'रहने दें')} onPress={() => setAsking(false)} />
            </>
          ) : (
            <Button kind="quiet" label={t('Delete my data', 'मेरा डेटा हटाएँ')} onPress={() => setAsking(true)} />
          )}
        </View>
      </Card>
      <T v="small" color={c.soft} center>
        {t(`Punyakatha ${Constants.expoConfig?.version ?? ''}`, `पुण्यकथा ${Constants.expoConfig?.version ?? ''}`)}
      </T>
    </Screen>
  );
}
