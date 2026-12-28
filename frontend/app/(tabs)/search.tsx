import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { useQuery } from '@apollo/client';
import NodeCard from '@/components/NodeCard';
import AppIcon from '@/components/icons';
import { SEARCH_NODES, type SearchNodesResult } from '@/graphql/queries';
import { colors, radius, shadows, spacing, typography } from '@/constants/theme';

export default function SearchScreen() {
  const [input, setInput] = useState('');
  const [query, setQuery] = useState('');
  const trimmed = query.trim();

  // Debounce so we don't fire a GraphQL request on every keystroke.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(input), 300);
    return () => clearTimeout(timer);
  }, [input]);

  const { data, loading } = useQuery<SearchNodesResult>(SEARCH_NODES, {
    variables: { search: trimmed },
    skip: trimmed.length === 0,
  });

  const results = data?.nodes ?? [];

  return (
    <View style={styles.screen}>
      <View style={styles.searchBar}>
        <AppIcon name="search" size={18} color={colors.primary} />
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Search deities, stories, festivals..."
          placeholderTextColor={colors.textSubtle}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
      </View>
      <FlatList
        data={results}
        keyExtractor={(n) => n.id}
        renderItem={({ item }) => <NodeCard node={item} showType />}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          input.trim().length === 0 ? (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <AppIcon name="search" size={28} color={colors.primary} />
              </View>
              <Text style={styles.hint}>Search across every deity, story, festival, practice and concept.</Text>
            </View>
          ) : loading ? (
            <Text style={styles.hint}>Searching…</Text>
          ) : (
            <Text style={styles.hint}>No results for “{trimmed}”.</Text>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    margin: spacing.screen,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.lg,
    ...shadows.sm,
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.text,
    paddingVertical: spacing.md,
  },
  list: { paddingHorizontal: spacing.screen, paddingBottom: spacing.xxl, flexGrow: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: spacing.xxl * 2 },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoftBorder,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  hint: { ...typography.body, color: colors.textSubtle, textAlign: 'center', marginTop: spacing.xxl },
});
