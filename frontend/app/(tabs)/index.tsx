import { useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import MythicBackdrop from '@/components/MythicBackdrop';
import NodeImage from '@/components/NodeImage';
import VerseOfDayCard from '@/components/VerseOfDayCard';
import AppIcon, { iconForType } from '@/components/icons';
import { useDailyFeature } from '@/hooks/useDaily';
import {
  hopFeedback,
  pressFeedback,
  riseTransform,
  useAmbientLoop,
  useParallaxRange,
  useStaggeredEntrance,
} from '@/lib/ambience';
import { animation, colors, gradients, radius, shadows, spacing, typography, typeColor } from '@/constants/theme';

const CATEGORIES: { type: string; title: string; blurb: string }[] = [
  { type: 'deity', title: 'Deities', blurb: 'Gods, goddesses and avatars' },
  { type: 'story', title: 'Stories', blurb: 'Myths, legends and epics' },
  { type: 'festival', title: 'Festivals', blurb: 'Celebrations and rites' },
  { type: 'practice', title: 'Practices', blurb: 'Rituals and devotion' },
  { type: 'concept', title: 'Concepts', blurb: 'Ideas and doctrines' },
  { type: 'temple', title: 'Sacred sites', blurb: 'Temples and pilgrimage places' },
  { type: 'text', title: 'Texts', blurb: 'Scriptures and epics' },
  { type: 'verse', title: 'Verses', blurb: 'Original verses and translations' },
];

export default function BrowseHome() {
  const scrollY = useRef(new Animated.Value(0)).current;
  const ambient = useAmbientLoop();
  const { daily, loading } = useDailyFeature();
  const heroAnim = useParallaxRange(scrollY, 0, -30, [0, 180]);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      scrollEventThrottle={16}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
    >
      <MythicBackdrop type="deity" motif="sparkles" variant="hero" style={styles.hero} ambient={ambient}>
        <Text style={styles.eyebrow}>A companion for the rich canvas of faith</Text>
        <Animated.Text
          style={[
            styles.heroTitle,
            heroAnim.move ? { transform: [{ translateY: heroAnim.move }], opacity: heroAnim.fade } : null,
          ]}
        >
          Scripture Companion
        </Animated.Text>
        <Text style={styles.heroSub}>
          Browse deities, stories, festivals, verses and more — or talk with the companion about
          what the tradition teaches.
        </Text>
        <View style={styles.chipRow}>
          <View style={styles.chip}>
            <AppIcon name="chat" size={13} color={colors.primary} />
            <Text style={styles.chipText}>Chat with the companion</Text>
          </View>
        </View>
      </MythicBackdrop>

      <VerseOfDayCard daily={daily} loading={loading} />

      <Text style={styles.sectionEyebrow}>Explore the corpus</Text>
      <View style={styles.ruleRow}>
        <LinearGradient colors={gradients.goldFoil} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.rule} />
      </View>
      <View style={styles.grid}>
        {CATEGORIES.map((cat, index) => {
          const tint = typeColor(cat.type);
          const icon = iconForType(cat.type);
          const entrance = useStaggeredEntrance(index);
          return (
            <Animated.View key={cat.type} style={[styles.tileWrap, riseTransform(entrance)]}>
              <PressScale>
                <Link href={{ pathname: '/browse/[type]', params: { type: cat.type } }} asChild>
                  <Pressable style={styles.tile} onPress={hopFeedback}>
                    <NodeImage type={cat.type} variant="card" style={StyleSheet.absoluteFill} />
                    <LinearGradient colors={gradients.inkFade} style={StyleSheet.absoluteFill} />
                    <LinearGradient colors={gradients.cardSheen} style={styles.tileSheen} />
                    <View style={[styles.tileSeal, { borderColor: tint + '66' }]}>
                      <AppIcon name={icon} size={16} color={tint} />
                    </View>
                    <View style={styles.tileBody}>
                      <Text style={styles.tileTitle}>{cat.title}</Text>
                      <Text style={styles.tileBlurb}>{cat.blurb}</Text>
                    </View>
                  </Pressable>
                </Link>
              </PressScale>
            </Animated.View>
          );
        })}
      </View>
    </ScrollView>
  );
}

function PressScale({ children }: { children: React.ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  const pressIn = () => {
    pressFeedback();
    Animated.timing(scale, { toValue: 0.98, duration: animation.easingPress, useNativeDriver: true }).start();
  };
  const pressOut = () => Animated.spring(scale, { toValue: 1, ...animation.springPress }).start();
  return (
    <Pressable onPressIn={pressIn} onPressOut={pressOut} style={styles.pressable}>
      <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxl },
  hero: { paddingHorizontal: spacing.screen, paddingVertical: spacing.xxl * 1.4, paddingBottom: spacing.xl },
  eyebrow: { ...typography.eyebrow, color: colors.primary, marginBottom: spacing.sm },
  heroTitle: { ...typography.display, color: colors.text, fontSize: 34, lineHeight: 42, maxWidth: 540 },
  heroSub: { ...typography.body, color: colors.textMuted, marginTop: spacing.md, lineHeight: 24, maxWidth: 480 },
  chipRow: { marginTop: spacing.lg, flexDirection: 'row' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: colors.primarySoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoftBorder,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  chipText: { ...typography.caption, color: colors.text },
  sectionEyebrow: { ...typography.eyebrow, color: colors.primary, marginHorizontal: spacing.screen, marginTop: spacing.xl, marginBottom: spacing.xs },
  ruleRow: { marginHorizontal: spacing.screen, marginBottom: spacing.md },
  rule: { height: 2, width: 38, borderRadius: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing.screen, gap: spacing.md },
  tileWrap: { flexBasis: '46%', flexGrow: 1 },
  pressable: {},
  tile: {
    justifyContent: 'flex-end',
    minHeight: 172,
    borderRadius: radius.lg,
    overflow: 'hidden',
    padding: spacing.lg,
    ...shadows.md,
  },
  tileSheen: { position: 'absolute', left: 0, right: 0, top: 0, height: 30 },
  tileSeal: {
    position: 'absolute',
    top: spacing.sm + 2,
    left: spacing.sm + 2,
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11, 13, 18, 0.72)',
    borderWidth: 1,
  },
  tileBody: { gap: 2 },
  tileTitle: { ...typography.cardTitle, color: colors.text, fontSize: 19, lineHeight: 25 },
  tileBlurb: { ...typography.caption, color: colors.textMuted, lineHeight: 18 },
});