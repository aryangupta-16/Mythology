import { useCallback } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { listConversations, deleteConversation, ApiError, type ConversationSummary } from '@/api/chat';
import { useDeviceId } from '@/hooks/useDeviceId';
import { persistConversationId } from '@/hooks/useConversationId';
import AppIcon from '@/components/icons';
import { colors, radius, spacing, typography } from '@/constants/theme';

function formatWhen(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Past-chats modal (A10): lists every conversation that now has server-side
 * history (GET /conversations) newest-first. Tapping one persists its id and
 * jumps back to the chat tab, which resumes that thread. Also supports deleting
 * a conversation so stale threads don't pile up.
 */
export default function HistoryModal() {
  const { deviceId, ready } = useDeviceId();
  const router = useRouter();
  const queryClient = useQueryClient();

  const history = useQuery({
    queryKey: ['conversation-history', deviceId],
    queryFn: () => listConversations(deviceId as string),
    enabled: ready && !!deviceId,
    retry: false,
  });

  const resume = useCallback(
    async (id: string) => {
      await persistConversationId(id);
      router.push({ pathname: '/chat', params: { resume: id } });
    },
    [router],
  );

  const remove = useCallback(
    async (summary: ConversationSummary) => {
      Alert.alert(
        'Delete this chat?',
        `“${summary.last_message || 'Untitled chat'}” will be removed from your history.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteConversation(summary.id);
              } finally {
                await queryClient.invalidateQueries({ queryKey: ['conversation-history'] });
              }
            },
          },
        ],
      );
    },
    [queryClient],
  );

  const offline =
    history.isError &&
    history.error instanceof ApiError &&
    history.error.status === 0;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Past chats</Text>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Close past chats"
          hitSlop={8}
          style={styles.closeButton}
        >
          <AppIcon name="close" size={22} color={colors.text} />
        </Pressable>
      </View>

      {history.isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : offline ? (
        <View style={styles.center}>
          <AppIcon name="cloudOff" size={40} color={colors.textSubtle} />
          <Text style={styles.message}>
            Past chats couldn’t load — they live on the server, so checking your connection and
            retrying will bring them back.
          </Text>
          <Pressable
            style={styles.retryButton}
            onPress={() => history.refetch()}
            accessibilityRole="button"
          >
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : history.data?.length === 0 ? (
        <View style={styles.center}>
          <AppIcon name="chat" size={40} color={colors.textSubtle} />
          <Text style={styles.message}>
            No past chats yet. Ask the companion something and your conversations will show up
            here.
          </Text>
        </View>
      ) : (
        <FlatList
          data={history.data}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => resume(item.id)}
              accessibilityRole="button"
              accessibilityLabel={`Resume chat: ${item.last_message || 'untitled'}`}
              style={styles.row}
            >
              <View style={styles.rowIcon}>
                <AppIcon name="dot" size={12} color={colors.primary} />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowText} numberOfLines={2}>
                  {item.last_message || (item.last_message_role === 'user' ? 'You asked…' : 'Companion replied')}
                </Text>
                <Text style={styles.rowMeta}>
                  {item.message_count} message{item.message_count === 1 ? '' : 's'} · {formatWhen(item.updated_at)}
                </Text>
              </View>
              <Pressable
                onPress={() => remove(item)}
                accessibilityRole="button"
                accessibilityLabel={`Delete chat`}
                hitSlop={8}
                style={styles.deleteButton}
              >
                <AppIcon name="trash" size={18} color={colors.textSubtle} />
              </Pressable>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  title: { ...typography.heading, color: colors.text },
  closeButton: { padding: 4 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, gap: spacing.md },
  message: { ...typography.body, color: colors.textMuted, textAlign: 'center', lineHeight: 22 },
  retryButton: {
    backgroundColor: colors.primarySoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoftBorder,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 2,
  },
  retryText: { ...typography.captionStrong, color: colors.primary },
  list: { padding: spacing.screen, gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  rowIcon: { width: 24, alignItems: 'center' },
  rowBody: { flex: 1 },
  rowText: { ...typography.body, color: colors.text, marginBottom: 2 },
  rowMeta: { ...typography.caption, color: colors.textSubtle },
  deleteButton: { padding: 4 },
});