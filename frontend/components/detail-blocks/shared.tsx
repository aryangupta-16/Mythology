import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/constants/theme';

/** A labelled paragraph block used across the type-specific renderers. */
export function Field({
  label,
  children,
}: {
  label: string;
  children?: React.ReactNode;
}) {
  if (children === null || children === undefined || children === '') return null;
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{children}</Text>
    </View>
  );
}

export function BlockSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.xl },
  title: {
    ...typography.heading,
    color: colors.text,
    marginBottom: spacing.md,
  },
  field: { marginBottom: spacing.md },
  label: {
    ...typography.captionStrong,
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  value: { ...typography.body, color: colors.text, lineHeight: 24 },
});
