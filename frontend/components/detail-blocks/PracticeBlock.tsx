import { StyleSheet, Text, View } from 'react-native';
import type { Node } from '@/graphql/types';
import { BlockSection, Field } from './shared';
import { colors, radius, spacing, typography } from '@/constants/theme';

export default function PracticeBlock({ node }: { node: Node }) {
  const p = node.practice;
  if (!p) return null;
  return (
    <BlockSection title="Practice">
      <Field label="Purpose">{p.purpose}</Field>
      <Field label="Frequency">{p.frequency}</Field>
      {p.steps.length > 0 ? (
        <View style={styles.steps}>
          <Text style={styles.stepsLabel}>Steps</Text>
          {p.steps.map((step) => (
            <View key={step.stepNumber} style={styles.stepRow}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{step.stepNumber}</Text>
              </View>
              <Text style={styles.stepText}>{step.instruction}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </BlockSection>
  );
}

const styles = StyleSheet.create({
  steps: { marginTop: spacing.xs },
  stepsLabel: {
    ...typography.captionStrong,
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: spacing.md,
  },
  stepRow: { flexDirection: 'row', marginBottom: spacing.md, alignItems: 'flex-start' },
  stepNumber: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  stepNumberText: { ...typography.captionStrong, color: colors.primary },
  stepText: { ...typography.body, color: colors.text, flex: 1, lineHeight: 22 },
});
