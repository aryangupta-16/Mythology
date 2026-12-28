import { useState } from 'react';
import { Clipboard, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import type { Node } from '@/graphql/types';
import { BlockSection, Field } from './shared';
import AudioPlayer from '@/components/AudioPlayer';
import { colors, radius, spacing, typography } from '@/constants/theme';

/** Builds the shareable/copyable text for a verse: translation is the primary
 * line, with the original (where present) and attribution as quiet context. */
function verseShareText(v: NonNullable<Node['verse']>): string {
  const parts: string[] = [];
  if (v.translation) parts.push(v.translation);
  if (v.textContent) parts.push(`\n${v.textContent}`);
  if (v.sourceAttribution) parts.push(`\n— ${v.sourceAttribution}`);
  return parts.join('\n').trim();
}

export default function VerseBlock({ node }: { node: Node }) {
  const v = node.verse;
  const [copied, setCopied] = useState(false);
  if (!v) return null;

  const onCopy = () => {
    const text = verseShareText(v);
    if (!text) return;
    Clipboard.setString(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const onShare = () => {
    const text = verseShareText(v);
    if (!text) return;
    Share.share({ message: text });
  };

  return (
    <BlockSection title="Verse">
      {v.textContent ? (
        <View>
          <Field label="Original">
            <Text style={styles.sanskrit}>{v.textContent}</Text>
          </Field>
          <AudioPlayer text={v.textContent} label="Hear it in Sanskrit" labelActive="Stop speech" />
        </View>
      ) : null}
      <Field label="Translation">{v.translation}</Field>
      {v.translation && !v.textContent ? (
        <AudioPlayer text={v.translation} label="Hear the translation" labelActive="Stop speech" />
      ) : null}
      {v.sourceAttribution ? <Text style={styles.attribution}>— {v.sourceAttribution}</Text> : null}
      <Field label="Commentary">{v.commentary}</Field>
      {v.translation || v.textContent ? (
        <View style={styles.actions}>
          <Pressable
            style={styles.actionChip}
            onPress={onCopy}
            accessibilityRole="button"
            accessibilityLabel={copied ? 'Verse copied' : 'Copy verse'}
          >
            <Text style={[styles.actionText, copied && styles.actionTextActive]}>
              {copied ? 'Copied' : 'Copy'}
            </Text>
          </Pressable>
          <Pressable
            style={styles.actionChip}
            onPress={onShare}
            accessibilityRole="button"
            accessibilityLabel="Share verse"
          >
            <Text style={styles.actionText}>Share</Text>
          </Pressable>
        </View>
      ) : null}
      {(v.text || v.parent) && (
        <View style={styles.links}>
          {v.text ? (
            <Link href={{ pathname: '/node/[slug]', params: { slug: v.text.slug } }} asChild>
              <Text style={styles.link}>In {v.text.title}</Text>
            </Link>
          ) : null}
          {v.parent ? (
            <Link href={{ pathname: '/node/[slug]', params: { slug: v.parent.slug } }} asChild>
              <Text style={styles.link}>Parent: {v.parent.title}</Text>
            </Link>
          ) : null}
        </View>
      )}
    </BlockSection>
  );
}

const styles = StyleSheet.create({
  links: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, marginTop: spacing.sm },
  link: { ...typography.bodyStrong, color: colors.primary, textDecorationLine: 'underline' },
  sanskrit: { ...typography.quote, fontSize: 17, lineHeight: 32, color: colors.text },
  attribution: {
    ...typography.caption,
    color: colors.textSubtle,
    fontStyle: 'italic',
    marginBottom: spacing.lg,
  },
  actions: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  actionChip: {
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  actionText: { ...typography.captionStrong, color: colors.textMuted },
  actionTextActive: { color: colors.grounded },
});