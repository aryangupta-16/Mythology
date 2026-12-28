import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { useConversationId } from '@/hooks/useConversationId';
import { useDeviceId } from '@/hooks/useDeviceId';
import {
  getConversation,
  streamChat,
  regenerateAnswer,
  deleteConversation,
  ApiError,
  TimeoutError,
  type Citation,
  type ChatMessage,
  type ChatResponse,
} from '@/api/chat';
import MessageBubble from '@/components/chat/MessageBubble';
import ChatInput from '@/components/chat/ChatInput';
import FollowUpChips from '@/components/chat/FollowUpChips';
import InlineNotice from '@/components/InlineNotice';
import AppIcon from '@/components/icons';
import { buildFollowUpSuggestions } from '@/lib/followUps';
import { colors, radius, spacing, typography } from '@/constants/theme';

interface UiMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  local?: boolean;
  retryable?: boolean;
  /** Text to re-send when this (failed) message is retried — the original
   * user text, never the error copy. */
  resendText?: string;
  citations?: Citation[];
  grounded?: boolean;
  streaming?: boolean;
}

function toUiMessage(m: ChatMessage): UiMessage {
  return { id: m.id, role: m.role, content: m.content, citations: m.citations ?? [], grounded: m.grounded };
}

function toUiFromStream(r: ChatResponse, localId: string): UiMessage {
  return {
    id: localId,
    role: 'assistant',
    content: r.message,
    local: true,
    citations: r.citations,
    grounded: r.grounded,
  };
}

// A handful of curated openings for a brand-new conversation. Kept short and
// factual so the first answer is always grounded in the app store.
const SUGGESTED_PROMPTS = [
  'Who is Krishna?',
  'What is karma?',
  'Tell me the story behind Diwali',
  'What does the Gita say about worry?',
];

const RATE_LIMIT_MESSAGE =
  'You’ve reached today’s chat limit. Come back tomorrow to keep talking.';

export default function ChatScreen() {
  const { conversationId, ready, setConversationId, reset } = useConversationId();
  const { deviceId } = useDeviceId();
  const router = useRouter();
  const params = useLocalSearchParams<{ resume?: string }>();
  const [optimistic, setOptimistic] = useState<UiMessage[]>([]);
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const listRef = useRef<FlatList<UiMessage>>(null);
  const autoRetriedRef = useRef(false);
  const optimisticAckRef = useRef(false);
  const streamRef = useRef<{ cancel: () => void } | null>(null);
  const stopPressedRef = useRef(false);
  const streamingIdRef = useRef<string | null>(null);

  const history = useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: () => getConversation(conversationId as string),
    enabled: ready && !!conversationId,
    retry: false,
  });

  useEffect(() => {
    if (history.error instanceof ApiError && history.error.status === 404) {
      reset();
    }
  }, [history.error, reset]);

  const messages: UiMessage[] = [...(history.data?.messages.map(toUiMessage) ?? []), ...optimistic];
  const isStreaming = streamingIdRef.current !== null;

  const historyOffline =
    !history.isLoading &&
    history.isError &&
    history.error instanceof ApiError &&
    history.error.status === 0;

  useEffect(() => {
    if (!optimisticAckRef.current) return;
    if (history.isRefetching) return;
    if (history.dataUpdatedAt > 0 && history.data?.messages?.length) {
      optimisticAckRef.current = false;
      setOptimistic([]);
    }
  }, [history.dataUpdatedAt, history.isRefetching, history.data?.messages?.length]);

  // Resume a conversation picked from the history modal (A10): <chat?resume=id>
  useEffect(() => {
    if (!ready) return;
    const resume = typeof params.resume === 'string' ? params.resume : null;
    if (!resume || resume === streamingIdRef.current) return;
    streamingIdRef.current = resume;
    setConversationId(resume);
    router.setParams({ resume: undefined });
    streamingIdRef.current = null;
  }, [params.resume, ready, setConversationId, router]);

  const performSend = (text: string, convId: string | null, retryOf?: UiMessage) => {
    const localId = retryOf?.id ?? `pending-${Date.now()}`;
    const replyId = `${localId}-reply`;
    setOptimistic((prev) => {
      const base = retryOf ? prev.filter((m) => m.id !== retryOf.id) : prev;
      return [
        ...base,
        { id: localId, role: 'user', content: text },
        { id: replyId, role: 'assistant', content: '', local: true, streaming: true },
      ];
    });

    const onError = (err: unknown) => {
      streamRef.current = null;
      streamingIdRef.current = null;
      if (stopPressedRef.current) {
        stopPressedRef.current = false;
        setOptimistic((prev) => prev.filter((m) => m.id !== replyId));
        return;
      }
      if (err instanceof ApiError && err.status === 404 && !autoRetriedRef.current) {
        autoRetriedRef.current = true;
        optimisticAckRef.current = false;
        reset();
        performSend(text, null);
        return;
      }
      autoRetriedRef.current = false;
      optimisticAckRef.current = false;
      const message =
        err instanceof ApiError && err.status === 429
          ? RATE_LIMIT_MESSAGE
          : err instanceof TimeoutError || (err instanceof ApiError && err.status === 0)
            ? 'I couldn’t reach the companion — looks like you’re offline or the server is down. Tap to retry.'
            : 'Sorry — I couldn’t reach the companion right now. Tap to retry.';
      setOptimistic((prev) => [
        ...prev.filter((m) => m.id !== replyId),
        {
          id: replyId,
          role: 'assistant',
          content: message,
          local: true,
          retryable: true,
          resendText: text,
        },
      ]);
    };

    const call = streamChat(text, convId, deviceId, (delta) => {
      setOptimistic((prev) =>
        prev.map((m) => (m.id === replyId ? { ...m, content: m.content + delta, streaming: true } : m)),
      );
    });
    streamRef.current = call;
    streamingIdRef.current = replyId;

    call.promise.then(
      (r) => {
        streamRef.current = null;
        streamingIdRef.current = null;
        autoRetriedRef.current = false;
        setConversationId(r.conversation_id);
        setOptimistic((prev) =>
          prev.map((m) => (m.id === replyId ? { ...m, ...toUiFromStream(r, replyId) } : m)),
        );
        optimisticAckRef.current = true;
        history.refetch();
      },
      onError,
    );
  };

  const stop = () => {
    stopPressedRef.current = true;
    streamRef.current?.cancel();
    streamRef.current = null;
    streamingIdRef.current = null;
    setOptimistic((prev) => prev.filter((m) => m.streaming !== true));
  };

  const regenerate = (convId: string) => {
    const target = messages[messages.length - 1];
    if (!target || target.role !== 'assistant' || target.retryable || target.streaming) return;
    setRegeneratingId(target.id);
    // Fire the server-side prune + re-answer, then reconcile with history.
    regenerateAnswer(convId, deviceId).then(
      () => {
        setRegeneratingId(null);
        optimisticAckRef.current = true;
        setOptimistic([]);
        history.refetch();
      },
      () => {
        setRegeneratingId(null);
      },
    );
  };

  const clearConversation = async () => {
    if (conversationId) {
      // Fire-and-forget; the server eventually cleans up the old conversation.
      deleteConversation(conversationId).catch(() => {});
    }
    await reset();
    setOptimistic([]);
  };

  useEffect(() => {
    if (messages.length) {
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    }
  }, [messages.length, messages[messages.length - 1]?.content]);

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const showSuggestions = messages.length === 0 && !isStreaming;

  const last = messages[messages.length - 1];
  const showFollowUps =
    !!last &&
    last.role === 'assistant' &&
    !last.retryable &&
    !last.streaming &&
    !isStreaming &&
    regeneratingId === null;
  const followUps = showFollowUps ? buildFollowUpSuggestions({ grounded: last.grounded, citations: last.citations }) : [];
  const canRegenerate =
    !!conversationId &&
    !!last &&
    last.role === 'assistant' &&
    !last.retryable &&
    !last.streaming &&
    !isStreaming &&
    regeneratingId === null;

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={90}
    >
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        renderItem={({ item }) => (
          <MessageBubble
            role={item.role}
            content={item.content}
            onRetry={
              item.retryable
                ? () => performSend(item.resendText ?? item.content, conversationId, item)
                : undefined
            }
            citations={item.citations}
            onCitationPress={(slug) => router.push(`/node/${slug}`)}
            onRegenerate={canRegenerate && item.id === last.id ? () => regenerate(conversationId as string) : undefined}
            regenerating={regeneratingId === item.id}
          />
        )}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          historyOffline ? (
            <InlineNotice
              variant="offline"
              message="Previous messages couldn’t load. Your conversation is stored on the server and will return once you’re back online."
              actionLabel="Retry"
              onAction={() => history.refetch()}
            />
          ) : null
        }
        ListFooterComponent={
          showFollowUps && followUps.length > 0 ? (
            <FollowUpChips suggestions={followUps} onSelect={(t) => performSend(t, conversationId)} />
          ) : null
        }
        ListEmptyComponent={
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <AppIcon name="leaf" size={28} color={colors.primary} />
          </View>
          <Text style={styles.emptyEyebrow}>Scripture Companion</Text>
          <Text style={styles.emptyTitle}>Ask about the tradition</Text>
          <Text style={styles.emptyText}>
            Explore deities, stories, festivals, verses and more — or find comfort in the teachings.
          </Text>
          {showSuggestions ? (
            <View style={styles.suggestions}>
              {SUGGESTED_PROMPTS.map((prompt) => (
                <Pressable
                  key={prompt}
                  style={styles.suggestionChip}
                  onPress={() => performSend(prompt, conversationId)}
                  accessibilityRole="button"
                >
                  <Text style={styles.suggestionText}>{prompt}</Text>
                  <AppIcon name="arrowUp" size={12} color={colors.primary} />
                </Pressable>
              ))}
            </View>
          ) : (
            <Text style={styles.sentGoback}>
              <Link href="/chat/history">
                <Text style={styles.sentGobackLink}>Open past chats</Text>
              </Link>{' '}
            </Text>
          )}
        </View>
        }
        keyboardShouldPersistTaps="handled"
      />
      <View style={styles.composerBar}>
        {isStreaming ? (
          <Pressable
            onPress={stop}
            style={styles.stopButton}
            accessibilityRole="button"
            accessibilityLabel="Stop the reply"
            hitSlop={8}
          >
            <AppIcon name="stop" size={14} color={colors.text} />
            <Text style={styles.stopText}>Stop</Text>
          </Pressable>
        ) : conversationId ? (
          <Pressable
            onPress={clearConversation}
            style={styles.newChatButton}
            accessibilityRole="button"
            accessibilityLabel="Start a new chat"
            hitSlop={8}
          >
            <AppIcon name="plusCircle" size={16} color={colors.textSubtle} />
            <Text style={styles.newChatText}>New chat</Text>
          </Pressable>
        ) : null}
        <ChatInput onSend={(t) => performSend(t, conversationId)} disabled={isStreaming} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.screen, paddingBottom: spacing.lg, flexGrow: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  composerBar: { backgroundColor: colors.surfaceRaised, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  newChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.sm,
  },
  newChatText: { ...typography.captionStrong, color: colors.textSubtle },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    marginLeft: spacing.screen,
    marginTop: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
  },
  stopText: { ...typography.captionStrong, color: colors.text },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xl,
  },
  emptyIcon: {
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
  emptyEyebrow: { ...typography.eyebrow, color: colors.primary, marginBottom: spacing.sm, textAlign: 'center' },
  emptyTitle: { ...typography.heading, color: colors.text, marginBottom: spacing.xs, textAlign: 'center' },
  emptyText: { ...typography.body, color: colors.textMuted, textAlign: 'center', lineHeight: 22, marginBottom: spacing.lg },
  suggestions: { gap: spacing.sm, alignSelf: 'stretch', marginTop: spacing.sm },
  suggestionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 4,
  },
  suggestionText: { ...typography.body, color: colors.textMuted, flex: 1 },
  sentGoback: { ...typography.caption, color: colors.textSubtle, textAlign: 'center', marginTop: spacing.sm },
  sentGobackLink: { color: colors.primary, fontWeight: '600' },
});