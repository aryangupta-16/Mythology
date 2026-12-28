import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import NodeImage from '@/components/NodeImage';
import AppIcon, { iconForType } from '@/components/icons';
import { useAmbientLoop } from '@/lib/ambience';
import type { Node } from '@/graphql/types';
import { animation, colors, gradients, radius, spacing, typography } from '@/constants/theme';

interface Props {
  node: Node;
}

/**
 * The shared detail-screen header. Artwork for the node (when supplied) — or
 * the aurora-gradient + custom glyph fallback for its type — acts as the hero
 * image, overlaid with a gold rule + serif title + summary. Content fades and
 * slides in on mount for a premium, editorial feel.
 */
export default function DetailHeader({ node }: Props) {
  const icon = iconForType(node.nodeType);
  const ambient = useAmbientLoop();
  const entry = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entry, { toValue: 1, duration: animation.duration.slow, useNativeDriver: true }).start();
  }, [entry]);

  const translateY = entry.interpolate({ inputRange: [0, 1], outputRange: [10, 0] });

  return (
    <NodeImage slug={node.slug} type={node.nodeType} variant="hero" style={styles.backdrop} ambient={ambient}>
      <LinearGradient colors={gradients.inkFadeStrong} style={StyleSheet.absoluteFill} />
      <Animated.View style={[styles.overlay, { opacity: entry, transform: [{ translateY }] }]}>
        <View style={styles.eyebrowRow}>
          <View style={styles.typePill}>
            <AppIcon name={icon} size={12} color={colors.primary} />
            <Text style={styles.typeText}>{node.nodeType}</Text>
          </View>
        </View>
        <Text style={styles.title}>{node.title}</Text>
        {node.subtitle ? <Text style={styles.subtitle}>{node.subtitle}</Text> : null}
        <View style={styles.ruleRow}>
          <LinearGradient colors={gradients.goldFoil} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.rule} />
        </View>
        {node.summary ? <Text style={styles.summary}>{node.summary}</Text> : null}
      </Animated.View>
    </NodeImage>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    paddingHorizontal: spacing.screen,
    paddingVertical: spacing.xxl,
    paddingBottom: spacing.xl,
    marginBottom: spacing.md,
  },
  overlay: { marginTop: spacing.xl },
  eyebrowRow: { flexDirection: 'row', marginBottom: spacing.md },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    backgroundColor: colors.primarySoft,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.primarySoftBorder,
  },
  typeText: {
    ...typography.eyebrow,
    color: colors.text,
    fontSize: 11,
    letterSpacing: 1.6,
  },
  title: { ...typography.display, color: colors.text, marginBottom: spacing.xs },
  subtitle: { ...typography.body, color: colors.textMuted },
  ruleRow: { marginTop: spacing.md, marginBottom: spacing.sm },
  rule: { height: 2, width: 48, borderRadius: 2 },
  summary: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.sm,
    lineHeight: 24,
    maxWidth: 560,
  },
});