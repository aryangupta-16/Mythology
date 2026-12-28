import { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Citation } from '@/api/chat';
import AppIcon from '@/components/icons';
import { animation, colors, radius, shadows, spacing, typography } from '@/constants/theme';

interface Props {
  role: 'user' | 'assistant';
  content: string;
  /** When present, the assistant message is tappable (retry a failed turn). */
  onRetry?: () => void;
  /** App-sourced grounding chips rendered under assistant replies. Tapping one
   * opens the node detail screen (``onCitationPress`` receives the slug). */
  citations?: Citation[];
  onCitationPress?: (slug: string) => void;
  /** When set, the *last* assistant message gets a "regenerate reply" action
   * that replaces this answer with a freshly computed one (A8). */
  onRegenerate?: () => void;
  /** True while a regenerate request is in flight — the action turns into a
   * spinner and the bubble dims slightly. */
  regenerating?: boolean;
}

const MAX_CITATION_CHIPS = 3;

/**
 * A single chat message. User messages align right as a filled ember-pill;
 * assistant messages align left with an avatar dot and a soft surface bubble.
 * No grounding tags or citation markers — just clean message content, plus
 * optional tappable citation chips and a regenerate action on the last reply.
 * New messages spring in from below for a soft, premium entrance. Message
 * bubbles that carry `onRetry` (a failed turn) are tappable to re-send.
 */
export default function MessageBubble({
  role,
  content,
  onRetry,
  citations,
  onCitationPress,
  onRegenerate,
  regenerating,
}: Props) {
  const isUser = role === 'user';

  const bg = isUser ? colors.primary : colors.surface;
  const borderColor = isUser ? colors.primary : colors.primarySoftBorder;
  const textColor = isUser ? colors.textOnPrimary : colors.text;

  const entry = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(entry, { toValue: 1, ...animation.spring }).start();
  }, [entry]);

  const translateY = entry.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });
  const chips = (citations ?? []).slice(0, MAX_CITATION_CHIPS);

  return (
    <Animated.View
      style={[styles.row, isUser ? styles.userRow : styles.assistantRow, { opacity: entry, transform: [{ translateY }] }]}
    >
      {!isUser && (
        <View style={styles.avatar}>
          <AppIcon name="leaf" size={14} color={colors.primary} />
        </View>
      )}
      <View style={styles.column}>
        <Pressable
          onPress={onRetry}
          disabled={!onRetry}
          accessibilityRole={onRetry ? 'button' : undefined}
          accessibilityLabel={onRetry ? 'Retry this message' : undefined}
          style={[styles.bubbleWrap, onRetry && styles.retryable]}
        >
          <View
            style={[
              styles.bubble,
              { backgroundColor: bg, borderColor },
              isUser && styles.userBubble,
              regenerating && styles.regenerating,
            ]}
          >
            <Text style={[styles.text, { color: textColor }]}>{content}</Text>
            {onRetry ? (
              <View style={styles.retryRow}>
                <AppIcon name="refresh" size={13} color={colors.primary} />
                <Text style={styles.retryText}>Tap to retry</Text>
              </View>
            ) : null}
          </View>
        </Pressable>

        {!isUser && chips.length > 0 ? (
          <View style={styles.citations}>
            {chips.map((citation) => (
              <Pressable
                key={citation.node_id}
                onPress={onCitationPress ? () => onCitationPress(citation.slug) : undefined}
                disabled={!onCitationPress}
                accessibilityRole={onCitationPress ? 'button' : undefined}
                accessibilityLabel={`Open ${citation.title}`}
                style={styles.citationChip}
              >
                <AppIcon name="bookmark" size={11} color={colors.primary} />
                <Text style={styles.citationText} numberOfLines={1}>
                  {citation.title}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}

            {!isUser && onRegenerate ? (
              <Pressable
                onPress={regenerating ? undefined : onRegenerate}
                disabled={regenerating}
                accessibilityRole={regenerating ? undefined : 'button'}
                accessibilityLabel="Regenerate this reply"
                hitSlop={8}
                style={styles.regenerateRow}
              >
                {regenerating ? (
                  <>
                    <ActivityIndicator size="small" color={colors.primary} />
                    <Text style={styles.regenerateText}>Regenerating…</Text>
                  </>
                ) : (
                  <>
                    <AppIcon name="refresh" size={13} color={colors.primary} />
                    <Text style={styles.regenerateText}>Regenerate reply</Text>
                  </>
                )}
              </Pressable>
            ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { marginBottom: spacing.md, flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  userRow: { justifyContent: 'flex-end' },
  assistantRow: { justifyContent: 'flex-start' },
  column: { maxWidth: '82%', flexShrink: 1 },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoftBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  bubbleWrap: { maxWidth: '100%' },
  retryable: { maxWidth: '100%' },
  bubble: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    ...shadows.md,
  },
  userBubble: { borderBottomRightRadius: radius.sm },
  regenerating: { opacity: 0.6 },
  text: { ...typography.body, lineHeight: 22 },
  retryRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: spacing.sm },
  retryText: { ...typography.captionStrong, color: colors.primary },
  citations: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingLeft: spacing.sm,
  },
  citationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.primarySoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoftBorder,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    maxWidth: 220,
  },
  citationText: { ...typography.caption, color: colors.textMuted, flexShrink: 1 },
  regenerateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: spacing.xs,
    paddingLeft: spacing.sm,
  },
  regenerateText: { ...typography.captionStrong, color: colors.primary },
});