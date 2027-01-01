import { View } from 'react-native';
import { Card, Screen, T } from '@/components/ui';
import { useText } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const POINTS: [[string, string], [string, string]][] = [
  [
    ['What stays on your phone', 'जो आपके फ़ोन पर रहता है'],
    ['Saved items, reading progress, japa counts, daily practice, settings and past questions. There is no account and we cannot see any of it.', 'सहेजी चीज़ें, पढ़ने की प्रगति, जप गिनती, दैनिक साधना, सेटिंग्स और पुराने प्रश्न। कोई खाता नहीं है और हम इनमें से कुछ भी नहीं देख सकते।'],
  ],
  [
    ['When you ask a question', 'जब आप प्रश्न पूछते हैं'],
    ['Your question and the last few messages of that conversation go to our server and to OpenAI, which writes the answer. Our server does not store them. OpenAI may keep them for up to 30 days to check for misuse. Please do not include names, phone numbers or other private details.', 'आपका प्रश्न और उस बातचीत के पिछले कुछ संदेश हमारे सर्वर और OpenAI को जाते हैं, जो उत्तर लिखता है। हमारा सर्वर इन्हें सहेजता नहीं। दुरुपयोग की जाँच के लिए OpenAI इन्हें 30 दिन तक रख सकता है। कृपया नाम, फ़ोन नंबर या निजी जानकारी न लिखें।'],
  ],
  [
    ['When you report an answer', 'जब आप किसी उत्तर की शिकायत करते हैं'],
    ['The question, the answer and your reason are sent to us so that we can correct it. Nothing that identifies you is attached.', 'प्रश्न, उत्तर और आपका कारण हमें भेजा जाता है ताकि हम उसे सुधार सकें। आपकी पहचान बताने वाली कोई बात साथ नहीं जाती।'],
  ],
  [
    ['What we do not do', 'जो हम नहीं करते'],
    ['No advertisements, no trackers, no selling of data, and no access to your location, contacts or photos.', 'कोई विज्ञापन नहीं, कोई ट्रैकर नहीं, डेटा की बिक्री नहीं, और आपके स्थान, संपर्कों या तस्वीरों तक पहुँच नहीं।'],
  ],
  [
    ['Your choice', 'आपका अधिकार'],
    ['Settings has one button that deletes everything the app has stored on this phone.', 'सेटिंग्स में एक बटन है जो इस फ़ोन पर ऐप का सहेजा सब कुछ हटा देता है।'],
  ],
  [
    ['Contact', 'संपर्क'],
    ['Write to aryanguptaa.1604@gmail.com', 'aryanguptaa.1604@gmail.com पर लिखें'],
  ],
];

export default function Privacy() {
  const { t, p } = useText();
  const c = useTheme();
  return (
    <Screen back reading title={t('Privacy', 'गोपनीयता')}>
      <Card style={{ gap: 22 }}>
        {POINTS.map(([h, b]) => (
          <View key={h[0]} style={{ gap: 4 }}>
            <T v="label">{p(h)}</T>
            <T color={c.soft}>{p(b)}</T>
          </View>
        ))}
      </Card>
    </Screen>
  );
}
