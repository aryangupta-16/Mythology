import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import AppIcon from '@/components/icons';
import { animation, colors, radius, shadows, spacing, typography } from '@/constants/theme';

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
}

/**
 * The chat composer. A pill-shaped input on a raised dark bar with an
 * animated, icon-based send button that shows a loading spinner while a
 * message is in flight, scales on press, and glows brighter when there's text.
 */
export default function ChatInput({ onSend, disabled }: Props) {
  const [text, setText] = useState('');
  const canSend = text.trim().length > 0 && !disabled;

  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(glow, { toValue: canSend ? 1 : 0, duration: animation.duration.base, useNativeDriver: true }).start();
  }, [canSend, glow]);

  const pressIn = () => {
    if (!canSend) return;
    Animated.timing(scale, { toValue: 0.9, duration: animation.easingPress, useNativeDriver: true }).start();
  };
  const pressOut = () => Animated.spring(scale, { toValue: 1, ...animation.springPress }).start();

  const submit = () => {
    if (!canSend) return;
    onSend(text.trim());
    setText('');
  };

  const glowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.45, 1] });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <View style={styles.container}>
        <View style={styles.inputWrap}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Ask about scripture, deities, festivals..."
            placeholderTextColor={colors.textSubtle}
            multiline
            onSubmitEditing={submit}
            returnKeyType="send"
          />
        </View>
        <Animated.View style={[styles.send, { opacity: glowOpacity, transform: [{ scale }] }, !canSend && styles.sendDisabled]}>
          <Pressable onPress={submit} disabled={!canSend} onPressIn={pressIn} onPressOut={pressOut} hitSlop={8} style={styles.sendInner}>
            {disabled ? (
              <ActivityIndicator size="small" color={colors.textOnPrimary} />
            ) : (
              <AppIcon name="arrowUp" size={20} color={colors.textOnPrimary} />
            )}
          </Pressable>
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.surfaceRaised,
  },
  inputWrap: {
    flex: 1,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    ...shadows.sm,
  },
  input: {
    ...typography.body,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    paddingVertical: Platform.OS === 'ios' ? spacing.md : spacing.sm,
    maxHeight: 120,
  },
  send: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.glow,
  },
  sendDisabled: { backgroundColor: colors.borderStrong, shadowOpacity: 0.1 },
  sendInner: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
});