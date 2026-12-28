import { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery, NetworkStatus } from '@apollo/client';
import { Stack } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import NodeCard from '@/components/NodeCard';
import MythicBackdrop from '@/components/MythicBackdrop';
import FilterChipRow from '@/components/FilterChipRow';
import AppIcon, { iconForType } from '@/components/icons';
import {
  GET_NODES_BY_TYPE,
  GET_FILTER_OPTIONS,
  type GetNodesByTypeResult,
  type GetFilterOptionsResult,
} from '@/graphql/queries';
import type { GQLNodeType } from '@/graphql/types';
import { colors, gradients, radius, spacing, typography } from '@/constants/theme';

const PAGE = 50;

const TITLES: Record<string, string> = {
  deity: 'Deities',
  story: 'Stories',
  festival: 'Festivals',
  practice: 'Practices',
  concept: 'Concepts',
  text: 'Texts',
  verse: 'Verses',
  temple: 'Sacred sites',
};

// Chips are offered only on categories with a graph-derived grouping (stories
// by source text, festivals/practices by deity); the backend returns [] for
// the rest, so the row simply doesn't render.

export default function BrowseType() {
  const { type } = useLocalSearchParams<{ type: string }>();
  const title = TITLES[type] ?? 'Browse';
  const nodeType = (type ?? '') as GQLNodeType;
  const icon = iconForType(type ?? 'deity');

  const [linkedTo, setLinkedTo] = useState<string | null>(null);
  const hasMoreRef = useRef(true);

  const { data, loading, error, fetchMore, networkStatus } = useQuery<GetNodesByTypeResult>(
    GET_NODES_BY_TYPE,
    { variables: { nodeType, linkedTo, limit: PAGE } },
  );

  const { data: filterData } = useQuery<GetFilterOptionsResult>(GET_FILTER_OPTIONS, {
    variables: { nodeType },
  });
  const filterOptions = (filterData?.filterOptions ?? []).length > 0
    ? filterData?.filterOptions
    : null;

  // A new filter (or clearing it) restarts the list from page zero.
  useEffect(() => {
    hasMoreRef.current = true;
  }, [linkedTo]);

  const nodes = data?.nodes ?? [];
  const fetchingMore = networkStatus === NetworkStatus.fetchMore;

  const loadMore = () => {
    if (loading || fetchingMore || !hasMoreRef.current) return;
    fetchMore({
      variables: { nodeType, linkedTo, limit: PAGE, offset: nodes.length },
      updateQuery: (prev: GetNodesByTypeResult, { fetchMoreResult }: { fetchMoreResult?: GetNodesByTypeResult }) => {
        if (!fetchMoreResult) return prev;
        hasMoreRef.current = fetchMoreResult.nodes.length >= PAGE;
        const seen = new Set(prev.nodes.map((n) => n.id));
        const fresh = fetchMoreResult.nodes.filter((n) => !seen.has(n.id));
        return { nodes: [...prev.nodes, ...fresh] };
      },
    });
  };

  const selectFilter = (slug: string | null) => {
    if (slug === linkedTo) return;
    setLinkedTo(slug);
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title }} />
      <FlatList
        data={nodes}
        keyExtractor={(n) => n.id}
        renderItem={({ item }) => <NodeCard node={item} />}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        onEndReachedThreshold={0.4}
        onEndReached={loadMore}
        ListHeaderComponent={
          <>
            <MythicBackdrop type={type} variant="hero" style={styles.hero}>
              <View style={styles.headerRow}>
                <View style={styles.headerIcon}>
                  <AppIcon name={icon} size={18} color={colors.primary} />
                </View>
                <Text style={styles.eyebrow}>Explore</Text>
              </View>
              <Text style={styles.header}>{title}</Text>
              <View style={styles.ruleRow}>
                <LinearGradient colors={gradients.goldFoil} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.rule} />
              </View>
            </MythicBackdrop>
            {filterOptions ? (
              <View style={styles.filterWrap}>
                <FilterChipRow
                  options={filterOptions}
                  selected={linkedTo}
                  onSelect={selectFilter}
                />
              </View>
            ) : null}
          </>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator style={styles.center} color={colors.primary} />
          ) : error ? (
            <Text style={styles.error}>Could not load {title.toLowerCase()}.</Text>
          ) : linkedTo ? (
            <Text style={styles.empty}>
              No {title.toLowerCase()} here yet.
            </Text>
          ) : (
            <Text style={styles.empty}>No {title.toLowerCase()} found.</Text>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl },
  hero: {
    marginHorizontal: -spacing.screen,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.xl,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  headerIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoftBorder,
  },
  eyebrow: { ...typography.eyebrow, color: colors.primary },
  header: { ...typography.serifHeading, color: colors.text, maxWidth: 520 },
  ruleRow: { marginTop: spacing.md },
  rule: { height: 2, width: 42, borderRadius: 2 },
  filterWrap: { marginTop: spacing.sm, marginBottom: spacing.lg, gap: spacing.sm },
  center: { marginTop: spacing.xxl },
  error: { ...typography.body, color: colors.textSubtle, textAlign: 'center', marginTop: spacing.xxl },
  empty: { ...typography.body, color: colors.textSubtle, textAlign: 'center', marginTop: spacing.xxl },
});
