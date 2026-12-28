import { Pressable, StyleSheet, Text, View } from 'react-native';
import AppIcon, { type IconName } from '@/components/icons';
import { colors, radius, spacing, typography } from '@/constants/theme';

type NoticeVariant = 'error' | 'offline' | 'info';

const VARIANT_STYLES: Record<NoticeVariant, { icon: IconName; iconColor: string; bg: string }> = {
  offline: { icon: 'cloudOff', iconColor: colors.primary, bg: colors.primarySoft },
  error: { icon: 'alert', iconColor: colors.danger, bg: colors.surfaceMuted },
  info: { icon: 'info', iconColor: colors.textMuted, bg: colors.surfaceMuted },
};

const VARIANT_COPY: Record<NoticeVariant, string> = {
  offline: 'You’re offline',
  error: 'Something went wrong',
  info: 'Heads up',
};

/**
 * A single, consistent inline notice for offline/error/empty moments across
 * screens: banner-style, with a gentle icon, optional retry action.
 */
export default function InlineNotice({
  variant = 'info',
  message,
  actionLabel,
  onAction,
}: {
  variant?: NoticeVariant;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const v = VARIANT_STYLES[variant];
  return (
    <View style={[styles.banner, { backgroundColor: v.bg }]}>
      <AppIcon name={v.icon} size={18} color={v.iconColor} />
      <View style={styles.textWrap}>
        <Text style={styles.title}>{VARIANT_COPY[variant]}</Text>
        <Text style={styles.body}>{message}</Text>
      </View>
      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          hitSlop={8}
        >
          <Text style={styles.action}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    marginHorizontal: spacing.screen,
    marginTop: spacing.md,
  },
  textWrap: { flex: 1 },
  title: { ...typography.captionStrong, color: colors.text },
  body: { ...typography.caption, color: colors.textMuted, marginTop: 1 },
  action: { ...typography.captionStrong, color: colors.primary, textDecorationLine: 'underline' },
});