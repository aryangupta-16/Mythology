import { StyleSheet, Text, View } from 'react-native';
import type { Node } from '@/graphql/types';
import { BlockSection, Field } from './shared';
import { colors, radius, spacing, typography } from '@/constants/theme';

export default function TempleBlock({ node }: { node: Node }) {
  const t = node.temple;
  if (!t) return null;
  return (
    <BlockSection title="About this sacred site">
      {t.templeType ? (
        <View style={styles.typeChip}>
          <Text style={styles.typeText}>{t.templeType}</Text>
        </View>
      ) : null}
      {t.location ? <Field label="Location">{t.location}</Field> : null}
      {t.description ? <Field label="Description">{t.description}</Field> : null}
    </BlockSection>
  );
}

const styles = StyleSheet.create({
  typeChip: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySoft,
    borderColor: colors.primarySoftBorder,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    marginBottom: spacing.md,
  },
  typeText: { ...typography.captionStrong, color: colors.temple },
});