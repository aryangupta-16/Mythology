import { StyleSheet, Pressable, Text, View } from 'react-native';
import { Link } from 'expo-router';
import AppIcon from '@/components/icons';
import type { Node } from '@/graphql/types';
import { BlockSection, Field } from './shared';
import { colors, radius, shadows, spacing, typography } from '@/constants/theme';

/**
 * The story detail block. Long-form stories get a prominent "Read the story"
 * call-to-action that opens the immersive reader (larger serif prose, scroll
 * progress, reading time, continue-reading chain); the body itself also stays
 * available inline for quick skimming.
 */
export default function StoryBlock({ node }: { node: Node }) {
  const s = node.story;
  if (!s) return null;
  return (
    <BlockSection title="Story">
      {s.body ? (
        <Link href={{ pathname: '/story/[slug]', params: { slug: node.slug } }} asChild>
          <Pressable
            style={({ pressed }) => [styles.cta, pressed && styles.ctaPressed]}
            accessibilityLabel={`Read the story: ${node.title}`}
          >
            <AppIcon name="book" size={16} color={colors.textOnPrimary} />
            <Text style={styles.ctaText}>Read the story</Text>
          </Pressable>
        </Link>
      ) : null}
      <Field label="Body">{s.body}</Field>
      {s.sourceText ? (
        <View style={styles.sourceRow}>
          <Text style={styles.sourceLabel}>Source text</Text>
          <Link href={{ pathname: '/node/[slug]', params: { slug: s.sourceText.slug } }} asChild>
            <Text style={styles.sourceLink}>{s.sourceText.title}</Text>
          </Link>
        </View>
      ) : null}
    </BlockSection>
  );
}

const styles = StyleSheet.create({
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    ...shadows.sm,
  },
  ctaPressed: { opacity: 0.85 },
  ctaText: { ...typography.bodyStrong, color: colors.textOnPrimary },
  sourceRow: { marginBottom: spacing.md },
  sourceLabel: {
    ...typography.captionStrong,
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  sourceLink: {
    ...typography.bodyStrong,
    color: colors.primary,
    textDecorationLine: 'underline',
  },
});