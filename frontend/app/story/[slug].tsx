import { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import type { StoryLibraryEntry } from '@/graphql/queries';
import { useNodeBySlug } from '@/hooks/useNode';
import { useStoryLibrary } from '@/hooks/useStoryLibrary';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import MythicBackdrop from '@/components/MythicBackdrop';
import AppIcon from '@/components/icons';
import { hopFeedback, pressFeedback } from '@/lib/ambience';
import { colors, gradients, radius, shadows, spacing, typography, typeColor } from '@/constants/theme';

/**
 * The Immersive Story Reader — a distraction-free reading surface for story
 * nodes. Larger serif prose on the ink-well page, a hairline scroll-progress
 * bar, estimated reading time, the story's source-text chip, a continue-
 * reading chain to the next/previous story (grouped by source text), and
 * resume-at-my-position via AsyncStorage.
 */
export default function StoryReader() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { node, loading, error } = useNodeBySlug(slug ?? '');
  const { entries, indexOf } = useStoryLibrary();
  const { savedOffset, record } = useReadingProgress(slug ?? '');

  const scrollRef = useRef<ScrollView>(null);
  const hasRestored = useRef(false);
  const progress = useRef(new Animated.Value(0)).current;
  const progressRef = useRef(progress);
  progressRef.current = progress;

  useEffect(() => {
    if (savedOffset == null || hasRestored.current) return;
    hasRestored.current = true;
    const id = requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({ y: savedOffset, animated: false });
    });
    return () => cancelAnimationFrame(id);
  }, [savedOffset]);

  if (loading) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: '' }} />
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (error || !node || !node.story) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'Reader' }} />
        <Text style={styles.errorText}>We couldn’t open this story — it may have been removed.</Text>
      </View>
    );
  }

  const story = node.story;
  const body = story.body ?? '';
  const paragraphs = body.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  const idx = indexOf(node.slug);
  const prev = idx > 0 ? entries[idx - 1] : null;
  const next = idx >= 0 && idx < entries.length - 1 ? entries[idx + 1] : null;
  const tint = typeColor('story');
  const words = body.trim() ? body.trim().split(/\s+/).length : 0;
  const mins = words ? Math.max(1, Math.round(words / 200)) : 0;
  const meta = words ? `${words.toLocaleString()} words · ~${mins} min read` : '';

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const max = Math.max(1, contentSize.height - layoutMeasurement.height);
    progressRef.current.setValue(Math.min(1, Math.max(0, contentOffset.y / max)));
    record(contentOffset.y);
  };

  const barWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: '' }} />
      <View style={[styles.barTrack, { backgroundColor: colors.story + '22' }]}>
        <Animated.View style={[styles.barFill, { backgroundColor: tint, width: barWidth }]} />
      </View>
      <ScrollView
        ref={scrollRef}
        style={styles.screen}
        contentContainerStyle={styles.content}
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <MythicBackdrop type="story" variant="hero" style={styles.hero}>
          <Text style={styles.eyebrow}>Story</Text>
          <Text style={styles.title}>{node.title}</Text>
          {node.subtitle ? <Text style={styles.subtitle}>{node.subtitle}</Text> : null}
          <View style={styles.ruleRow}>
            <LinearGradient colors={gradients.goldFoil} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.rule} />
          </View>
          <View style={styles.ruleRow}>
            <LinearGradient colors={gradients.goldFoil} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.rule} />
          </View>
          {story.sourceText ? (
            <Link href={{ pathname: '/node/[slug]', params: { slug: story.sourceText.slug } }} asChild>
              <Pressable style={styles.chip} onPressIn={() => pressFeedback()}>
                <AppIcon name="scroll" size={13} color={colors.primary} />
                <Text style={styles.chipText}>{story.sourceText.title}</Text>
              </Pressable>
            </Link>
          ) : null}
          {meta ? <Text style={styles.meta}>{meta}</Text> : null}
        </MythicBackdrop>

        <View style={styles.prose}>
          {paragraphs.length > 0 ? (
            paragraphs.map((p, i) => (
              <Text key={i} style={[styles.paragraph, i > 0 && styles.paragraphGap]}>
                {p.trim()}
              </Text>
            ))
          ) : (
            <Text style={styles.paragraph}>This story doesn’t have a written retelling yet.</Text>
          )}
        </View>

        {node.summary ? (
          <View style={styles.summaryWrap}>
            <Text style={styles.eyebrowRaised}>In brief</Text>
            <Text style={styles.summary}>{node.summary}</Text>
          </View>
        ) : null}

        <View style={styles.nav}>
          {next ? <StoryNavCard label="Next story" node={next} tint={tint} forward /> : null}
          {prev ? <StoryNavCard label="Previous story" node={prev} tint={tint} /> : null}
          <Link href={{ pathname: '/browse/[type]', params: { type: 'story' } }} asChild>
            <Pressable onPressIn={() => pressFeedback()}>
              <Text style={styles.libraryLink}>All stories</Text>
            </Pressable>
          </Link>
        </View>
      </ScrollView>
    </View>
  );
}

function StoryNavCard({
  label,
  node,
  tint,
  forward,
}: {
  label: string;
  node: StoryLibraryEntry;
  tint: string;
  forward?: boolean;
}) {
  return (
    <Link href={{ pathname: '/story/[slug]', params: { slug: node.slug } }} asChild>
      <Pressable onPressIn={() => pressFeedback()} onPress={() => hopFeedback()} style={styles.navCard}>
        {!forward ? <AppIcon name="arrowRight" size={18} color={tint} style={{ transform: [{ rotate: '180deg' }] }} /> : null}
        <View style={[styles.navCardLeft, forward && { alignItems: 'flex-end' }]}>
          <Text style={[styles.navLabel, { color: tint }]}>{label}</Text>
          <Text style={styles.navTitle} numberOfLines={2}>
            {node.title}
          </Text>
        </View>
        {forward ? <AppIcon name="arrowRight" size={18} color={tint} /> : null}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  errorText: { ...typography.body, color: colors.textSubtle, marginTop: spacing.md },
  barTrack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    zIndex: 10,
  },
  barFill: { height: 3 },
  content: { paddingBottom: spacing.xxl * 2 },
  hero: {
    paddingHorizontal: spacing.screen + spacing.md,
    paddingTop: spacing.xl * 2,
    paddingBottom: spacing.xl * 1.5,
  },
  eyebrow: { ...typography.eyebrow, color: colors.primary, marginBottom: spacing.sm },
  title: { ...typography.display, color: colors.text, maxWidth: 560 },
  subtitle: { ...typography.caption, color: colors.textMuted, marginTop: spacing.sm },
  ruleRow: { marginTop: spacing.md },
  rule: { height: 2, width: 42, borderRadius: 2 },
  chip: {
    alignSelf: 'flex-start',
    marginTop: spacing.lg,
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderStrong,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
  },
  chipText: { ...typography.captionStrong, color: colors.text },
  meta: { ...typography.captionStrong, color: colors.primary, marginTop: spacing.md },
  prose: {
    marginHorizontal: spacing.screen + spacing.md,
    marginTop: spacing.xl * 2,
    marginBottom: spacing.xl,
  },
  paragraph: {
    fontFamily: 'PlayfairDisplay_400Regular',
    fontSize: 19,
    lineHeight: 32,
    color: colors.text,
  },
  paragraphGap: { marginTop: spacing.lg },
  summaryWrap: {
    marginHorizontal: spacing.screen + spacing.md,
    marginBottom: spacing.xl,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  eyebrowRaised: { ...typography.eyebrow, marginBottom: spacing.sm },
  summary: { ...typography.body, color: colors.textMuted },
  nav: { marginHorizontal: spacing.screen + spacing.md, gap: spacing.md, marginTop: spacing.xl },
  navCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadows.sm,
  },
  navCardLeft: { flex: 1, paddingRight: spacing.md },
  navLabel: { ...typography.eyebrow, fontSize: 11, marginBottom: spacing.xs },
  navTitle: { ...typography.cardTitle, color: colors.text },
  libraryLink: {
    ...typography.bodyStrong,
    color: colors.primary,
    textAlign: 'center',
    marginTop: spacing.sm,
    textDecorationLine: 'underline',
  },
});