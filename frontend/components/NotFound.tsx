import { useText } from '@/lib/store';
import { Button, Empty, Screen } from './ui';

export function NotFound() {
  const { t } = useText();
  return (
    <Screen back reading>
      <Empty
        title={t('This page is not here', 'यह पृष्ठ यहाँ नहीं है')}
        note={t('The link may be old. Everything else is where you left it.', 'शायद लिंक पुराना है। बाकी सब यथावत है।')}
        action={<Button label={t('Go to Today', 'आज पर जाएँ')} href="/" />}
      />
    </Screen>
  );
}
