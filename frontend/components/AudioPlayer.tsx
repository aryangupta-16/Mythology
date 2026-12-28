import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAudioPlayer } from '@/hooks/useAudioPlayer';
import AppIcon from '@/components/icons';
import { colors, radius, spacing, typography } from '@/constants/theme';

interface AudioPlayerProps {
  text: string | null;
  /** Idle label, e.g. "Hear this verse". Defaults to "Hear". */
  label?: string;
  /** Label while speaking, e.g. "Playing…". Defaults to "Stop". */
  labelActive?: string;
  /** iOS/web language override (controlled via options in the hook). */
}

/**
 * A compact speech control used by detail blocks and the verses on the home
 * screen. Showcases the original Sanskrit when present and falls back to the
 * translation otherwise. One voice plays at a time across the whole app.
 */
export default function AudioPlayer({ text, label = 'Hear', labelActive = 'Stop' }: AudioPlayerProps) {
  const { speaking, play, stop } = useAudioPlayer(text);
  if (!text) return null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: speaking }}
      onPress={speaking ? stop : play}
      style={({ pressed }) => [styles.player, pressed && styles.playerPressed]}
    >
      <View style={[styles.icon, speaking && styles.iconActive]}>
        <AppIcon name={speaking ? 'stop' : 'volume'} size={14} color={colors.textOnPrimary} />
      </View>
      <Text style={styles.label}>{speaking ? labelActive : label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  player: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.sm,
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm - 2,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
  },
  playerPressed: { backgroundColor: colors.surfaceSoft },
  icon: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
  },
  iconActive: { backgroundColor: colors.accent },
  label: { ...typography.captionStrong, color: colors.text },
});