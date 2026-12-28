import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import AppIcon from '@/components/icons';
import { colors, radius, spacing, typography } from '@/constants/theme';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Top-level render boundary. A crash in any screen surfaces a calm, branded
 * fallback with a reload instead of a white screen. Log hooks (e.g. Sentry)
 * slot into componentDidCatch.
 */
export default class AppErrorBoundary extends Component<Props, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    // Observability hook point (dev: console) — replace with Sentry in prod.
    if (__DEV__) {
      console.error('AppErrorBoundary caught:', error, info.componentStack);
    }
  }

  private readonly reset = () => {
    this.setState({ error: null });
  };

  override render() {
    if (!this.state.error) return this.props.children;
    return (
      <View style={styles.screen}>
        <View style={styles.iconCircle}>
          <AppIcon name="leaf" size={34} color={colors.primary} />
        </View>
        <Text style={styles.title}>Something went off the path</Text>
        <Text style={styles.body}>
          An unexpected error interrupted this screen. Your favourites and history are safe — try
          reloading.
        </Text>
        <Pressable style={styles.button} onPress={this.reset} accessibilityRole="button">
          <AppIcon name="refresh" size={18} color={colors.textOnPrimary} />
          <Text style={styles.buttonText}>Reload</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xxl,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoftBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: { ...typography.heading, color: colors.text, textAlign: 'center', marginBottom: spacing.sm },
  body: { ...typography.body, color: colors.textMuted, textAlign: 'center', lineHeight: 24, marginBottom: spacing.lg },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  buttonText: { ...typography.bodyStrong, color: colors.textOnPrimary },
});