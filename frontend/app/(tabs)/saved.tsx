import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useNodeBySlug } from '@/hooks/useNode';
import { useFavorites } from '@/hooks/useFavorites';
import NodeCard from '@/components/NodeCard';
import AppIcon from '@/components/icons';
import type { NodeCore } from '@/graphql/types';
import { colors, radius, spacing, typography } from '@/constants/theme';

/** One saved row: fetches the node for a slug and renders a NodeCard, so the
 * Saved tab stays in sync with the heart toggle on node detail. */
function SavedRow({ slug }: { slug: string }) {
  const { node, loading } = useNodeBySlug(slug);
  if (loading) {
    return (
      <View style={styles.rowLoading}>
        <ActivityIndicator color={colors.primary} size="small" />
        <Text style={styles.rowLoadingText}>{slug}</Text>
      </View>
    );
  }
  if (!node) return null;
  return <NodeCard node={node as NodeCore} showType />;
}

/**
 * Saved tab (A13): every node with a heart tapped anywhere in the app, newest
 * first. Rows navigate to the shared node detail route where the heart lives.
 * Removing is done from the detail screen itself — the list refreshes on focus.
 */
export default function SavedScreen() {
  const { slugs, ready } = useFavorites();

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (slugs.length === 0) {
    return (
      <View style={styles.center}>
        <View style={styles.emptyIcon}>
          <AppIcon name="bookmark" size={28} color={colors.primary} />
        </View>
        <Text style={styles.emptyTitle}>Nothing saved yet</Text>
        <Text style={styles.emptyText}>
          Save deities, stories, verses and more with the bookmark button on any
          detail page — they’ll show up here.
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.list}
      data={slugs}
      keyExtractor={(slug) => slug}
      renderItem={({ item }) => <SavedRow slug={item} />}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.screen },
  separator: { height: spacing.md },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.xxl,
    gap: spacing.sm,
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
    marginBottom: spacing.md,
  },
  emptyTitle: { ...typography.cardTitle, color: colors.text, marginTop: spacing.sm },
  emptyText: { ...typography.body, color: colors.textMuted, textAlign: 'center', lineHeight: 22 },
  rowLoading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    padding: spacing.lg,
  },
  rowLoadingText: { ...typography.caption, color: colors.textSubtle },
});