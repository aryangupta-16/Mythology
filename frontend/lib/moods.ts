import { verses, type Mood, type Pair, type Verse } from './content';
import { dayNumber } from './dates';

/** What someone may be carrying today, with a story and a prayer that meet it. */
export const MOODS: { id: Mood; title: Pair; line: Pair; story: string; prayer: string }[] = [
  { id: 'peace', title: ['Restless', 'मन अशांत है'], line: ['The mind wanders. It can be brought home gently.', 'मन भटकता है। उसे धीरे से लौटाया जा सकता है।'], story: 'shiva-halahala', prayer: 'shanti-mantra' },
  { id: 'grief', title: ['Sad or grieving', 'दुखी हूँ'], line: ['You do not have to be strong today. Sit with these words.', 'आज मज़बूत होना ज़रूरी नहीं। इन शब्दों के साथ बैठिए।'], story: 'mb-abhimanyu', prayer: 'mahamrityunjaya' },
  { id: 'courage', title: ['Afraid', 'डर लग रहा है'], line: ['Hanuman too had to be reminded of his strength.', 'हनुमान को भी अपना बल याद दिलाना पड़ा था।'], story: 'ram-hanuman-leap', prayer: 'hanuman-chalisa' },
  { id: 'anger', title: ['Angry', 'क्रोध आ रहा है'], line: ['Wait a moment before you act. Read one line slowly.', 'कुछ करने से पहले ठहरिए। एक पंक्ति धीरे से पढ़िए।'], story: 'mb-dice', prayer: 'om-namah-shivaya' },
  { id: 'work', title: ['Tired of trying', 'थक गया मन'], line: ['The effort is yours. The result was never in your hands.', 'प्रयास आपका है। फल कभी आपके हाथ में था ही नहीं।'], story: 'ram-setu', prayer: 'gayatri-mantra' },
  { id: 'faith', title: ['Looking for God', 'भगवान की खोज'], line: ['Whoever takes one step finds that they were already awaited.', 'जो एक कदम बढ़ाता है, वह पाता है कि उसकी प्रतीक्षा हो रही थी।'], story: 'vishnu-prahlada', prayer: 'vasudeva-mantra' },
  { id: 'learning', title: ['Studying', 'पढ़ाई का समय'], line: ['Learning grows each time you give it your full attention.', 'जितना ध्यान देंगे, विद्या उतनी बढ़ेगी।'], story: 'mb-ekalavya', prayer: 'saraswati-vandana' },
  { id: 'kindness', title: ['Thankful', 'आभारी हूँ'], line: ['A full heart is the best time to give.', 'मन भरा हो, तो देने का सबसे अच्छा समय है।'], story: 'krishna-sudama', prayer: 'bhojan-mantra' },
];

/** Verses for a mood, starting from a different one each day. */
export function versesFor(mood: Mood, now = new Date()): Verse[] {
  const list = verses.filter((v) => v.mood === mood);
  const from = dayNumber(now) % list.length;
  return [...list.slice(from), ...list.slice(0, from)];
}
