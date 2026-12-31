import { Linking } from 'react-native';
import { Row, Rows, Screen, T } from '@/components/ui';
import { credits } from '@/lib/content';
import { useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';

/** Artwork made for the app is described in the text above the list. */
const shared = credits.filter((x) => !x.made);

export default function Credits() {
  const { t } = useText();
  const c = useTheme();
  return (
    <Screen back reading title={t('Image credits', 'चित्र श्रेय')}>
      <T color={c.soft}>
        {t(
          'The pictures of the gods and stories are digital art made with AI for this app. The photographs below come from Wikimedia Commons. Thank you to the people who shared them. Pictures were resized and are cropped on screen. Press one to see the original and its licence.',
          'देवी-देवताओं और कथाओं के चित्र इस ऐप के लिए एआई से बनी डिजिटल कला हैं। नीचे दिए छायाचित्र विकिमीडिया कॉमन्स से हैं। इन्हें साझा करने वालों का धन्यवाद। चित्रों का आकार बदला गया है और स्क्रीन पर इनका कुछ भाग दिखता है। मूल चित्र और लाइसेंस देखने के लिए दबाएँ।',
        )}
      </T>
      <Rows>
        {shared.map((x, i) => (
          <Row key={x.image} first={i === 0} image={x.image} title={x.title} note={`${x.by}, ${x.licence}`} onPress={() => void Linking.openURL(x.page).catch(() => {})} />
        ))}
      </Rows>
    </Screen>
  );
}
