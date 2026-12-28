import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import NodeCard from '@/components/NodeCard';
import AppIcon from '@/components/icons';
interface RelatedSectionProps {
  node: Node;
}
import { animation, colors, gradients, radius, spacing, typography } from '@/constants/theme';

/**
 * Renders the node's connected content as tappable cards. Every related node
 * navigates to the same shared `node/[slug]` detail route, so this composes
 * recursively — tap a related card, and its own RelatedSection appears.
 * The `badge` shows the typed relation so each link is readable. Cards fade
 * in with a gentle stagger.
 */
export default function RelatedSection({ node }: RelatedSectionProps) {
  const related = Array.isArray((node as any).related) ? (node as any).related : [];
  if (related.length === 0) {
    return (
      <View style={styles.section}>
        <Text style={styles.heading}>Related</Text>
        <Text style={styles.empty}>No related content found for this node.</Text>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <View style={styles.headerIcon}>
          <AppIcon name="branch" size={16} color={colors.primary} />
        </View>
        <Text style={styles.eyebrow}>Connected content</Text>
      </View>
      <Text style={styles.heading}>Related</Text>
      <View style={styles.ruleRow}>
        <LinearGradient colors={gradients.goldFoil} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.rule} />
      </View>
      <Text style={styles.hint}>Explore connected stories, practices, festivals and texts.</Text>
      <View style={styles.list}>
        {related.map((r: any, i: number) => (
          <StaggerEntry key={`${r.relationLabel}-${r.node.id}`} index={i}>
            <NodeCard node={r.node} badgeLabel={r.relationLabel} />
          </StaggerEntry>
        ))}
      </View>
    </View>
  );
}

function StaggerEntry({ children, index }: { children: React.ReactNode; index: number }) {
  const entry = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(entry, {
        toValue: 1,
        duration: animation.duration.fast,
        delay: index * animation.stagger,
        useNativeDriver: true,
      }).start();
    }, 10);
    return () => clearTimeout(timer);
  }, [entry, index]);

  const translateY = entry.interpolate({ inputRange: [0, 1], outputRange: [12, 0] });
  return (
    <Animated.View style={{ opacity: entry, transform: [{ translateY }] }}>{children}</Animated.View>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: spacing.screen,
    marginTop: spacing.xl,
    paddingTop: spacing.xl,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.xs },
  headerIcon: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoftBorder,
  },
  eyebrow: { ...typography.eyebrow, color: colors.primary },
  ruleRow: { marginTop: spacing.sm, marginBottom: spacing.xs },
  rule: { height: 2, width: 36, borderRadius: 2 },
  list: { gap: spacing.md, marginTop: spacing.md },
  heading: { ...typography.heading, color: colors.text },
  hint: { ...typography.caption, color: colors.textMuted },
  empty: { ...typography.body, color: colors.textSubtle, marginTop: spacing.xs },
});