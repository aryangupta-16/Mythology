import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import NodeImage from '@/components/NodeImage';
import AppIcon, { iconForType } from '@/components/icons';
import type { NodeCore } from '@/graphql/types';
import { animation, colors, gradients, radius, shadows, spacing, typography, typeColor } from '@/constants/theme';

interface Props {
  node: NodeCore;
  /** optional small label shown in the top-right corner (e.g. relation). */
  badgeLabel?: string;
  /**
   * Show the node-type label on the card. Off by default: in type-scoped
   * lists (browse/deity, browse/story...) the screen hero + header already
   * say the type, so re-stating it on every row is noise. Turn it on in
   * cross-type surfaces (search, saved, related) where the type is useful.
   */
  showType?: boolean;
}

/**
 * A tappable content card with a square artwork tile (photo when supplied,
 * otherwise the aurora-gradient + custom type glyph for the node's type) and
 * a clean typographic hierarchy. Tapping navigates to the shared node/[slug]
 * route for recursive browsing. A thin top sheen and soft drop shadow lift
 * the card off the ink page.
 */
export default function NodeCard({ node, badgeLabel, showType = false }: Props) {
  const tint = typeColor(node.nodeType);
  const scale = useRef(new Animated.Value(1)).current;
  const icon = iconForType(node.nodeType);

  const pressIn = () => {
    Animated.timing(scale, { toValue: 0.98, duration: animation.easingPress, useNativeDriver: true }).start();
  };
  const pressOut = () => {
    Animated.spring(scale, { toValue: 1, ...animation.springPress }).start();
  };

  return (
    <Link href={{ pathname: '/node/[slug]', params: { slug: node.slug } }} asChild>
      <Pressable onPressIn={pressIn} onPressOut={pressOut} style={styles.pressable}>
        <Animated.View style={[styles.card, { transform: [{ scale }] }]}>
          <LinearGradient colors={gradients.cardSheen} style={styles.sheen} />
          <NodeImage slug={node.slug} type={node.nodeType} variant="card" style={styles.art}>
            <View style={[styles.seal, { borderColor: tint + '66' }]}>
              <AppIcon name={icon} size={14} color={tint} />
            </View>
          </NodeImage>
          <View style={styles.body}>
            {showType ? (
              <View style={styles.typeRow}>
                <View style={[styles.typeDot, { backgroundColor: tint }]} />
                <Text style={[styles.type, { color: tint }]} numberOfLines={1}>
                  {node.nodeType}
                </Text>
              </View>
            ) : null}
            <Text style={styles.title} numberOfLines={2}>
              {node.title}
            </Text>
            {node.subtitle ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {node.subtitle}
              </Text>
            ) : null}
            {node.summary ? (
              <Text style={styles.summary} numberOfLines={2}>
                {node.summary}
              </Text>
            ) : null}
            {badgeLabel ? (
              <View style={styles.badge}>
                <View style={[styles.badgeDot, { backgroundColor: tint }]} />
                <Text style={styles.badgeText} numberOfLines={1}>
                  {badgeLabel}
                </Text>
              </View>
            ) : null}
          </View>
        </Animated.View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  pressable: {},
  card: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.surfaceRaised,
    borderRadius: radius.lg,
    padding: spacing.sm + 2,
    gap: spacing.md,
    overflow: 'hidden',
    ...shadows.md,
  },
  sheen: { position: 'absolute', left: 0, right: 0, top: 0, height: 26 },
  art: { width: 88, height: 88, borderRadius: radius.md },
  seal: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(11, 13, 18, 0.7)',
    borderWidth: 1,
  },
  body: { flex: 1, justifyContent: 'center', paddingRight: spacing.xs, gap: 2 },
  typeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 1 },
  typeDot: { width: 6, height: 6, borderRadius: radius.pill },
  type: { ...typography.eyebrow, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase' },
  title: { ...typography.cardTitle, color: colors.text, fontSize: 17, lineHeight: 23 },
  subtitle: { ...typography.caption, color: colors.textMuted },
  summary: { ...typography.caption, fontSize: 12.5, color: colors.textSubtle, lineHeight: 18 },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    marginTop: spacing.xs,
    overflow: 'hidden',
  },
  badgeDot: { width: 5, height: 5, borderRadius: radius.pill },
  badgeText: { ...typography.caption, color: colors.textMuted, fontSize: 11 },
});