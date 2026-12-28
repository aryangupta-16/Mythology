import { StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';
import { colors, spacing, typography } from '@/constants/theme';

export default function NotFound() {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Page not found</Text>
      <Text style={styles.body}>That content isn’t available.</Text>
      <Link href="/" style={styles.link}>
        <Text style={styles.linkText}>Back to Browse</Text>
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background },
  title: { ...typography.display, color: colors.text },
  body: { ...typography.body, color: colors.textMuted, marginTop: spacing.sm },
  link: { marginTop: spacing.xl, padding: spacing.sm },
  linkText: { ...typography.bodyStrong, color: colors.primary },
});
