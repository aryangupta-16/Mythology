import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import AudioPlayer from '@/components/AudioPlayer';
import AppIcon from '@/components/icons';
import type { DailyFeature } from '@/graphql/types';
import { pressFeedback } from '@/lib/ambience';
import { colors, gradients, radius, shadows, spacing, typography } from '@/constants/theme';

interface VerseOfDayCardProps {
  daily: DailyFeature | null;
  loading?: boolean;
}

/**
 * The daily devotional wall on the home screen: the verse of the day (tap to
 * open, listen back in Sanskrit when available) paired with the mantra of the
 * day and its deity. A thin gold foil rule and custom glyph give it a more
 * considered, temple-inscription feel.
 */
export default function VerseOfDayCard({ daily, loading = false }: VerseOfDayCardProps) {
  const verse = daily?.verse ?? null;
  const mantra = daily?.mantra ?? null;

  return (
    <View style={styles.card}>
      <LinearGradient colors={gradients.cardSheen} style={styles.sheen} />
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <AppIcon name="feather" size={14} color={colors.verse} />
        </View>
        <Text style={styles.eyebrow}>Verse of the day</Text>
      </View>
      <View style={styles.ruleRow}>
        <LinearGradient colors={gradients.goldFoil} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.rule} />
      </View>

      {loading && !verse ? (
        <View>
          <Text style={[styles.quote, styles.skeletonWide]}> </Text>
          <Text style={[styles.quote, styles.skeletonNarrow]}> </Text>
          <Text style={[styles.attribution, styles.skeletonTiny]}> </Text>
        </View>
      ) : verse ? (
        <Link href={{ pathname: '/node/[slug]', params: { slug: verse.slug } }} asChild>
          <Pressable accessibilityRole="link" onPress={pressFeedback}>
            <Text style={styles.quote} numberOfLines={6}>
              {verse.verse?.translation}
            </Text>
            {verse.verse?.text?.title ? (
              <Text style={styles.attribution}>— {verse.verse.text.title}</Text>
            ) : null}
          </Pressable>
        </Link>
      ) : (
        <Text style={styles.unavailable}>The verse of the day isn’t available yet.</Text>
      )}

      {verse && verse.verse?.textContent ? (
        <AudioPlayer text={verse.verse.textContent} label="Hear it in Sanskrit" labelActive="Stop speech" />
      ) : null}

      {mantra ? (
        <>
          <View style={styles.divider} />
          <View style={styles.header}>
            <View style={styles.headerIcon}>
              <AppIcon name="spark" size={14} color={colors.gold} />
            </View>
            <Text style={styles.eyebrow}>Mantra of the day</Text>
          </View>
          <Link href={{ pathname: '/node/[slug]', params: { slug: mantra.node.slug } }} asChild>
            <Pressable accessibilityRole="link" onPress={pressFeedback}>
              <Text style={styles.mantra}>{mantra.mantra}</Text>
              <Text style={styles.attribution}>— {mantra.node.title}</Text>
            </Pressable>
          </Link>
          <AudioPlayer text={mantra.mantra} label="Hear the mantra" labelActive="Stop speech" />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginHorizontal: spacing.screen,
    marginTop: spacing.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  sheen: { position: 'absolute', left: 0, right: 0, top: 0, height: 30 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerIcon: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  eyebrow: { ...typography.eyebrow, color: colors.textMuted },
  ruleRow: { marginTop: spacing.sm, marginBottom: spacing.md },
  rule: { height: 2, width: 34, borderRadius: 2 },
  quote: { ...typography.quote, fontSize: 18, lineHeight: 28 },
  attribution: {
    ...typography.caption,
    color: colors.textSubtle,
    marginTop: spacing.sm,
    fontStyle: 'italic',
  },
  mantra: {
    ...typography.quote,
    fontSize: 15,
    lineHeight: 24,
    color: colors.gold,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.borderStrong,
    marginVertical: spacing.lg,
  },
  unavailable: { ...typography.caption, color: colors.textSubtle },
  skeletonWide: { backgroundColor: colors.surfaceMuted, marginBottom: spacing.sm, height: 18 },
  skeletonNarrow: { backgroundColor: colors.surfaceMuted, width: '70%', height: 18 },
  skeletonTiny: { backgroundColor: colors.surfaceMuted, width: '35%', marginTop: spacing.lg, height: 12 },
});