import { Linking } from 'react-native';
import { Row, Rows, Screen, T } from '@/components/ui';
import { credits } from '@/lib/content';
import { useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function Credits() {
  const { t } = useText();
  const c = useTheme();
  return (
    <Screen back reading title={t('Image credits', 'चित्र श्रेय')}>
      <T color={c.soft}>
        {t(
          'The photographs and paintings come from Wikimedia Commons. Thank you to the people who shared them. Pictures were resized and are cropped on screen. Press one to see the original and its licence.',
          'चित्र और छायाचित्र विकिमीडिया कॉमन्स से हैं। इन्हें साझा करने वालों का धन्यवाद। चित्रों का आकार बदला गया है और स्क्रीन पर इनका कुछ भाग दिखता है। मूल चित्र और लाइसेंस देखने के लिए दबाएँ।',
        )}
      </T>
      <Rows>
        {credits.map((x, i) => (
          <Row key={x.image} first={i === 0} image={x.image} title={x.title} note={`${x.by}, ${x.licence}`} onPress={() => void Linking.openURL(x.page).catch(() => {})} />
        ))}
      </Rows>
    </Screen>
  );
}
