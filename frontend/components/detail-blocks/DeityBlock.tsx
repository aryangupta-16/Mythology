import { StyleSheet, Text, View } from 'react-native';
import type { Node } from '@/graphql/types';
import { BlockSection, Field } from './shared';
import AudioPlayer from '@/components/AudioPlayer';
import TempleGallery from '@/components/detail-blocks/TempleGallery';
import { colors, radius, spacing, typography } from '@/constants/theme';

export default function DeityBlock({ node }: { node: Node }) {
  const d = node.deity;
  if (!d) return null;
  return (
    <BlockSection title="About this deity">
      <Field label="Domain">{d.domain}</Field>
      <Field label="Description">{d.description}</Field>
      {d.aliases && d.aliases.length > 0 ? (
        <View style={styles.aliases}>
          <Text style={styles.aliasesLabel}>Aliases</Text>
          <View style={styles.chips}>
            {d.aliases.filter(Boolean).map((a) => (
              <View key={a} style={styles.chip}>
                <Text style={styles.chipText}>{a}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}
      {d.primaryMantra ? (
        <Field label="Primary mantra">
          <Text style={styles.mantra}>{d.primaryMantra}</Text>
        </Field>
      ) : null}
      {d.primaryMantra ? (
        <AudioPlayer text={d.primaryMantra} label="Hear the mantra" labelActive="Stop speech" />
      ) : null}
      {d.family ? <Field label="Family and relations">{d.family}</Field> : null}
      {d.iconography ? <Field label="Iconography">{d.iconography}</Field> : null}
      {d.forms ? <Field label="Forms and aspects">{d.forms}</Field> : null}
      <TempleGallery temples={d.temples} />
    </BlockSection>
  );
}

const styles = StyleSheet.create({
  aliases: { marginBottom: spacing.md },
  aliasesLabel: {
    ...typography.captionStrong,
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  chipText: { ...typography.caption, color: colors.text },
  mantra: { fontStyle: 'italic', color: colors.accent },
});
