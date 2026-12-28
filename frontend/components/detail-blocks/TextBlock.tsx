import { StyleSheet, Text, View } from 'react-native';
import type { Node } from '@/graphql/types';
import { BlockSection, Field } from './shared';
import { colors, radius, spacing, typography } from '@/constants/theme';

const TEXT_TYPE_LABEL: Record<string, string> = {
  gita: 'Bhagavad Gita',
  itihasa: 'Itihasa (epic)',
  purana: 'Purana',
  upanishad: 'Upanishad',
  other: 'Other sacred text',
};

/** Plain-language detail block for text nodes (scriptures/epics), so a text
 * page is never a bare header — it explains what the work is and points at the
 * stories and verses drawn from it. */
export default function TextBlock({ node }: { node: Node }) {
  const t = node.text;
  if (!t) return null;
  const typeLabel = TEXT_TYPE_LABEL[t.textType] ?? t.textType;
  return (
    <BlockSection title="Scripture">
      <View style={styles.chipRow}>
        <View style={styles.chip}>
          <Text style={styles.chipText}>{typeLabel}</Text>
        </View>
      </View>
      <Field label="About this work">{t.description}</Field>
      <Text style={styles.hint}>
        The stories and verses on this page come from this work. Open a related card to explore it.
      </Text>
    </BlockSection>
  );
}

const styles = StyleSheet.create({
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.lg },
  chip: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  chipText: { ...typography.captionStrong, color: colors.textMuted },
  hint: { ...typography.caption, color: colors.textSubtle, lineHeight: 20, marginTop: spacing.xs },
});