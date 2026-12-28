import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useNodeBySlug } from '@/hooks/useNode';
import { useFavorites } from '@/hooks/useFavorites';
import DetailHeader from '@/components/DetailHeader';
import RelatedSection from '@/components/RelatedSection';
import DeityBlock from '@/components/detail-blocks/DeityBlock';
import StoryBlock from '@/components/detail-blocks/StoryBlock';
import FestivalBlock from '@/components/detail-blocks/FestivalBlock';
import PracticeBlock from '@/components/detail-blocks/PracticeBlock';
import ConceptBlock from '@/components/detail-blocks/ConceptBlock';
import VerseBlock from '@/components/detail-blocks/VerseBlock';
import TextBlock from '@/components/detail-blocks/TextBlock';
import TempleBlock from '@/components/detail-blocks/TempleBlock';
import AppIcon from '@/components/icons';
import { colors, radius, shadows, spacing, typography } from '@/constants/theme';

/**
 * The single, shared detail-screen template for every node type. It renders the
 * mythic-hero DetailHeader, picks the type-specific detail block by node type,
 * then RelatedSection. Related cards navigate to this same route, so the
 * interconnected-browsing experience recurses with zero extra code.
 */
export default function NodeDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { node, loading, error } = useNodeBySlug(slug ?? '');
  const { isFavorite, toggle } = useFavorites();

  const headerRight = () =>
    node ? (
      <Pressable
        onPress={() => toggle(node.slug)}
        accessibilityRole="button"
        accessibilityLabel={isFavorite(node.slug) ? 'Remove from saved' : 'Save this content'}
        hitSlop={8}
        style={{ paddingRight: 16 }}
      >
        <AppIcon name="bookmark" size={20} color={colors.primary} strokeWidth={isFavorite(node.slug) ? 2.2 : 1.6} />
      </Pressable>
    ) : null;

  if (loading) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: '' }} />
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (error || !node) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'Not found' }} />
        <Text style={styles.errorText}>We couldn’t load this content — it may have been removed.</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: '', headerRight }} />
      <ScrollView contentContainerStyle={styles.content}>
        <DetailHeader node={node} />
        <View style={styles.blocks}>
          {node.nodeType === 'deity' && <DeityBlock node={node} />}
          {node.nodeType === 'story' && <StoryBlock node={node} />}
          {node.nodeType === 'festival' && <FestivalBlock node={node} />}
          {node.nodeType === 'practice' && <PracticeBlock node={node} />}
          {node.nodeType === 'concept' && <ConceptBlock node={node} />}
          {node.nodeType === 'verse' && <VerseBlock node={node} />}
          {node.nodeType === 'text' && <TextBlock node={node} />}
          {node.nodeType === 'temple' && <TempleBlock node={node} />}
        </View>
        <RelatedSection node={node} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: spacing.xxl, flexGrow: 1 },
  blocks: {
    marginHorizontal: spacing.screen,
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    padding: spacing.lg,
    paddingTop: spacing.xl,
    ...shadows.md,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  errorText: { ...typography.body, color: colors.textSubtle, marginTop: spacing.md },
});