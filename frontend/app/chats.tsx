import { useState } from 'react';
import { View } from 'react-native';
import { Button, Empty, Row, Rows, Screen, T, Tap } from '@/components/ui';
import { formatDay } from '@/lib/dates';
import { useApp, useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Chats() {
  const { state, update } = useApp();
  const { t, lang } = useText();
  const c = useTheme();
  const [removing, setRemoving] = useState<string | null>(null);
  return (
    <Screen back reading title={t('Past questions', 'पुराने प्रश्न')}>
      {state.chats.length ? (
        <>
          <Rows>
            {state.chats.map((chat, i) => (
              <Row
                key={chat.id}
                first={i === 0}
                title={chat.messages[0]?.text ?? ''}
                note={formatDay(new Date(chat.updated), lang)}
                href={{ pathname: '/ask', params: { chat: chat.id } }}
                end={
                  <Tap
                    label={removing === chat.id ? t('Confirm delete', 'हटाने की पुष्टि करें') : t('Delete', 'हटाएँ')}
                    onPress={() => {
                      if (removing !== chat.id) return setRemoving(chat.id);
                      update((s) => ({ chats: s.chats.filter((x) => x.id !== chat.id) }));
                      setRemoving(null);
                    }}
                    style={{ minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' }}
                  >
                    <T v="strong" color={removing === chat.id ? c.danger : c.soft}>
                      {removing === chat.id ? t('Delete?', 'हटाएँ?') : t('Delete', 'हटाएँ')}
                    </T>
                  </Tap>
                }
              />
            ))}
          </Rows>
          <T v="small" color={c.soft}>
            {t('Your last 30 conversations are kept on this phone only.', 'पिछली 30 बातचीत केवल इसी फ़ोन पर रहती हैं।')}
          </T>
        </>
      ) : (
        <View>
          <Empty title={t('No questions yet', 'अभी कोई प्रश्न नहीं')} note={t('What you ask will be kept here, on this phone.', 'आप जो पूछेंगे वह यहाँ, इसी फ़ोन पर रहेगा।')} action={<Button label={t('Ask something', 'कुछ पूछें')} href="/ask" />} />
        </View>
      )}
    </Screen>
  );
}
