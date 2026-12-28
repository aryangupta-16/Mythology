import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import MythicBackdrop from '@/components/MythicBackdrop';
import AppIcon from '@/components/icons';
import { colors, gradients, radius, shadows, spacing, typography } from '@/constants/theme';

const ONBOARDED_KEY = 'scripture.companion/onboarded';

export async function markOnboarded(): Promise<void> {
  try {
    await AsyncStorage.setItem(ONBOARDED_KEY, '1');
  } catch {
    // non-fatal: the modal is only informational
  }
}

const PITCH = [
  {
    icon: 'compass' as const,
    title: 'Explore the corpus',
    body: 'Deities, stories, festivals, verses, practices and sacred sites — browsable and interconnected.',
  },
  {
    icon: 'chat' as const,
    title: 'Talk with the companion',
    body: 'Ask in your own words. Answers are grounded in the content here, with sources you can open.',
  },
  {
    icon: 'leaf' as const,
    title: 'Private by design',
    body: 'No account needed. Chat history is tied to your device, and bookmarks never leave it.',
  },
];

/**
 * Onboarding (A5): shown on first launch. The root layout makes this the
 * initial route until `scripture.companion/onboarded` is set; "Get started"
 * flips the flag and drops into the browse tab.
 */
export default function OnboardingModal() {
  const router = useRouter();
  const finish = async () => {
    await markOnboarded();
    router.replace('/');
  };

  return (
    <MythicBackdrop type="deity" motif="sparkles" variant="hero" style={styles.backdrop}>
      <LinearGradient colors={gradients.inkFadeStrong} style={StyleSheet.absoluteFill} />
      <View style={styles.screen}>
        <View style={styles.hero}>
          <View style={styles.heroIcon}>
            <AppIcon name="leaf" size={28} color={colors.primary} />
          </View>
          <Text style={styles.eyebrow}>Scripture Companion</Text>
          <Text style={styles.title}>Meet the tradition, honestly</Text>
          <Text style={styles.subtitle}>
            Browse and talk about deities, stories and teachings with a companion that stays
            grounded in the material — and never preaches.
          </Text>
        </View>

        <View style={styles.pitch}>
          {PITCH.map((item) => (
            <View key={item.title} style={styles.pitchRow}>
              <View style={styles.pitchIcon}>
                <AppIcon name={item.icon} size={18} color={colors.primary} />
              </View>
              <View style={styles.pitchBody}>
                <Text style={styles.pitchTitle}>{item.title}</Text>
                <Text style={styles.pitchText}>{item.body}</Text>
              </View>
            </View>
          ))}
        </View>

        <Pressable
          onPress={finish}
          accessibilityRole="button"
          accessibilityLabel="Get started"
          style={styles.cta}
        >
          <LinearGradient colors={gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.ctaBg} />
          <Text style={styles.ctaText}>Get started</Text>
          <AppIcon name="arrowRight" size={16} color={colors.textOnPrimary} />
        </Pressable>
      </View>
    </MythicBackdrop>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1 },
  screen: {
    flex: 1,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.xxl * 1.2,
    paddingBottom: spacing.xxl,
  },
  hero: { marginBottom: spacing.xl },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoftBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  eyebrow: { ...typography.eyebrow, color: colors.primary, marginBottom: spacing.xs },
  title: { ...typography.display, color: colors.text, fontSize: 30, lineHeight: 38, marginBottom: spacing.sm },
  subtitle: { ...typography.body, color: colors.textMuted, lineHeight: 23 },
  pitch: { gap: spacing.lg, marginBottom: spacing.xl },
  pitchRow: { flexDirection: 'row', gap: spacing.md },
  pitchIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pitchBody: { flex: 1 },
  pitchTitle: { ...typography.captionStrong, color: colors.text, marginBottom: 2 },
  pitchText: { ...typography.caption, color: colors.textMuted, lineHeight: 19 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.pill,
    paddingVertical: spacing.md + 2,
    marginTop: spacing.md,
    overflow: 'hidden',
    ...shadows.glow,
  },
  ctaBg: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  ctaText: { ...typography.captionStrong, color: colors.textOnPrimary, fontSize: 16 },
});