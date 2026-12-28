import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import AppIcon from '@/components/icons';
import { colors, gradients, radius, spacing, typography } from '@/constants/theme';

const ROWS = [
  {
    icon: 'fingerprint' as const,
    title: 'No account needed',
    body: 'The app works without signing in. Conversations and saved content are tied to this device.',
  },
  {
    icon: 'cloud' as const,
    title: 'Chat history on the server',
    body: 'Your past chats live on the companion server, keyed to an anonymous device id so they’re private to you.',
  },
  {
    icon: 'bookmark' as const,
    title: 'Saved content is local',
    body: 'The bookmarks tab stores only slugs on this device; nothing is shared.',
  },
];

/**
 * Settings modal (A19): honest about what the app stores where — no accounts,
 * server-backed chat history, local bookmarks. Reached from the gear button on
 * the Browse header.
 */
export default function SettingsModal() {
  const router = useRouter();
  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Close settings"
          hitSlop={8}
          style={styles.closeButton}
        >
          <AppIcon name="close" size={22} color={colors.text} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <AppIcon name="leaf" size={30} color={colors.primary} />
        <Text style={styles.title}>Scripture Companion</Text>
        <Text style={styles.subtitle}>
          A companion for exploring the rich canvas of the tradition — browse the corpus and
          talk with the companion while it sticks to what the content actually teaches.
        </Text>
        <View style={styles.ruleRow}>
          <LinearGradient colors={gradients.goldFoil} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={styles.rule} />
        </View>

        <View style={styles.rows}>
          {ROWS.map((row) => (
            <View key={row.title} style={styles.row}>
            <View style={styles.rowIcon}>
              <AppIcon name={row.icon} size={18} color={colors.primary} />
            </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowTitle}>{row.title}</Text>
                <Text style={styles.rowBodyText}>{row.body}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.lg,
  },
  closeButton: { padding: 4 },
  content: { padding: spacing.screen, paddingTop: spacing.xs },
  title: { ...typography.heading, color: colors.text, marginTop: spacing.md },
  subtitle: { ...typography.body, color: colors.textMuted, lineHeight: 23, marginTop: spacing.sm },
  ruleRow: { marginTop: spacing.md },
  rule: { height: 2, width: 36, borderRadius: 2 },
  rows: { gap: spacing.md, marginTop: spacing.xl },
  row: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceRaised,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowBody: { flex: 1 },
  rowTitle: { ...typography.captionStrong, color: colors.text, marginBottom: 2 },
  rowBodyText: { ...typography.caption, color: colors.textMuted, lineHeight: 19 },
});