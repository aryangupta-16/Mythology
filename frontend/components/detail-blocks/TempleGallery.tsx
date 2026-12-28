import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { colors, radius, shadows, spacing, typography } from '@/constants/theme';
import { countSacredSites, parseSacredSites, templeSlug } from '@/lib/sacredSites';

function ShrineGlyph() {
  return (
    <Svg width={72} height={72} viewBox="0 0 64 64" style={styles.glyph}>
      <Path
        d="M14 50 V42 M26 50 V34 M38 50 V34 M50 50 V42"
        stroke={colors.accent}
        strokeWidth={2}
        fill="none"
      />
      <Path
        d="M10 44 H54 M14 38 H50 M32 34 L32 16"
        stroke={colors.accent}
        strokeWidth={2}
        fill="none"
      />
      <Path d="M14 38 L32 18 L50 38 Z" stroke={colors.accent} strokeWidth={2} fill="none" />
      <Path d="M32 16 V10" stroke={colors.accent} strokeWidth={2} fill="none" />
      <Path d="M32 10 m-2.5 0 a2.5 2.5 0 1 0 5 0 a2.5 2.5 0 1 0 -5 0" stroke={colors.accent} strokeWidth={1.5} fill="none" />
    </Svg>
  );
}

export default function TempleGallery({ temples }: { temples?: string | null }) {
  const router = useRouter();
  const sites = parseSacredSites(temples);
  if (!sites.length) return null;

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>Sacred sites</Text>
        <View style={styles.countPill}>
          <Text style={styles.countText}>
            {countSacredSites(temples)} {sites.length === 1 ? 'site' : 'sites'}
          </Text>
        </View>
      </View>

      {sites.map((site, index) => {
        const slug = templeSlug(site.name);
        return (
          <View key={`${site.name}-${index}`} style={styles.card}>
            <ShrineGlyph />
            <View style={styles.nameRow}>
              <Text
                style={styles.name}
                onPress={
                  slug
                    ? () => router.push({ pathname: '/node/[slug]', params: { slug } })
                    : undefined
                }
                accessibilityRole={slug ? 'button' : undefined}
              >
                {site.name}
              </Text>
              {slug ? <Text style={styles.chevron}>›</Text> : null}
            </View>
            {site.detail ? (
              <View style={styles.detailRow}>
                <View style={styles.marker} />
                <Text style={styles.detail}>{site.detail}</Text>
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: spacing.xl },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  title: {
    ...typography.captionStrong,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  countPill: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 1,
  },
  countText: { ...typography.caption, color: colors.text },
  card: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    paddingRight: spacing.xl,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...shadows.sm,
  },
  glyph: { position: 'absolute', top: -6, right: -4, opacity: 0.09 },
  nameRow: { flexDirection: 'row', alignItems: 'center' },
  name: { ...typography.cardTitle, color: colors.text, flexShrink: 1, paddingRight: spacing.sm },
  chevron: { ...typography.cardTitle, color: colors.temple, fontSize: 24, lineHeight: 26 },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: spacing.sm,
  },
  marker: {
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: colors.accent,
    transform: [{ rotate: '45deg' }],
    marginTop: 5,
    marginRight: spacing.sm,
  },
  detail: { ...typography.caption, color: colors.textMuted, flex: 1, lineHeight: 18 },
});