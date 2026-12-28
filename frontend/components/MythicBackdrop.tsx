import { StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MythicArt, { type ArtAmbient } from '@/components/MythicArt';
import { typeGradientOf } from '@/constants/theme';

interface MythicBackdropProps {
  type?: string;
  /** Reserved: art is generated from ``type`` (SVG sun-mandala) so the old
   *  Ionicon glyph is no longer rendered. Kept optional for call-site safety. */
  motif?: string;
  children?: React.ReactNode;
  style?: object | ViewStyle;
  /** Larger emblem (full-screen heroes) vs compact ornament (card art). */
  variant?: 'hero' | 'card';
  /** Optional ambient values from ``useAmbientLoop`` for slow motion art. */
  ambient?: ArtAmbient | null;
}

/**
 * In-engine "mythic art" backdrop: a per-node-type dark aurora gradient with a
 * hand-authored SVG sun-mandala ornament anchored to the corner. No asset
 * pipeline — the emblem is composed at runtime so it's consistent,
 * lightweight, themeable, and crisp at any density. Used as the hero header
 * image / card art throughout the app.
 */
export default function MythicBackdrop({ type = 'deity', children, style, variant = 'card', ambient }: MythicBackdropProps) {
  const grad = typeGradientOf(type);
  const isHero = variant === 'hero';

  return (
    <LinearGradient colors={grad} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.base, style]}>
      {isHero ? (
        <MythicArt type={type} size={300} style={styles.artHero} animate={ambient} />
      ) : (
        <MythicArt type={type} size={150} style={styles.artCard} animate={ambient} />
      )}
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden' },
  artHero: { right: -60, bottom: -90 },
  artCard: { right: -38, bottom: -44 },
});