import { Pressable, StyleSheet, Text, View } from 'react-native';
import AppIcon from '@/components/icons';
import { colors, radius, spacing, typography } from '@/constants/theme';

interface Props {
  suggestions: string[];
  onSelect: (text: string) => void;
}

/**
 * Follow-up suggestion chips rendered beneath the *last* assistant answer (A9).
 * Tapping one sends it as the next user message. The chips are kept short and
 * grounded-friendly so the conversation continues without leaving the store.
 */
export default function FollowUpChips({ suggestions, onSelect }: Props) {
  if (suggestions.length === 0) return null;
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Keep going</Text>
      <View style={styles.row}>
        {suggestions.map((suggestion) => (
          <Pressable
            key={suggestion}
            onPress={() => onSelect(suggestion)}
            accessibilityRole="button"
            accessibilityLabel={suggestion}
            style={styles.chip}
          >
            <Text style={styles.chipText} numberOfLines={2}>
              {suggestion}
            </Text>
            <AppIcon name="arrowRight" size={12} color={colors.primary} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg, marginLeft: spacing.screen + 28, marginTop: -spacing.xs },
  label: { ...typography.eyebrow, color: colors.textSubtle, marginBottom: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxWidth: 280,
  },
  chipText: { ...typography.caption, color: colors.text, flex: 1 },
});