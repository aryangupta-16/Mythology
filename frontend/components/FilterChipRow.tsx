import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NodeFilterOption } from '@/graphql/types';
import { colors, radius, spacing, typography } from '@/constants/theme';

export default function FilterChipRow({
  options,
  selected,
  onSelect,
}: {
  options: NodeFilterOption[];
  selected: string | null;
  onSelect: (slug: string | null) => void;
}) {
  return (
    <View style={styles.row}>
      <Chip label="All" active={selected === null} onPress={() => onSelect(null)} />
      {options.map((o) => (
        <Chip
          key={o.slug}
          label={o.title}
          count={o.count}
          active={selected === o.slug}
          onPress={() => onSelect(o.slug)}
        />
      ))}
    </View>
  );
}

function Chip({
  label,
  count,
  active,
  onPress,
}: {
  label: string;
  count?: number;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.chip,
        active && styles.chipActive,
        pressed && styles.chipPressed,
      ]}
    >
      <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
        {label}
      </Text>
      {count != null ? (
        <View style={[styles.count, active && styles.countActive]}>
          <Text style={[styles.countText, active && styles.countTextActive]}>{count}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceRaised,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipPressed: { opacity: 0.75 },
  label: { ...typography.caption, color: colors.textMuted },
  labelActive: { ...typography.caption, color: colors.textOnPrimary, fontWeight: '600' },
  count: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countActive: { backgroundColor: colors.textOnPrimary + '33' },
  countText: { ...typography.caption, fontSize: 11, color: colors.textMuted },
  countTextActive: { ...typography.caption, fontSize: 11, color: colors.textOnPrimary, fontWeight: '700' },
});