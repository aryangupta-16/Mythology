import { useState } from 'react';
import { Image, ImageSourcePropType, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import MythicBackdrop from '@/components/MythicBackdrop';
import type { ArtAmbient } from '@/components/MythicArt';
import { categoryImageSource, nodeImageSource } from '@/lib/assets';
import { gradients } from '@/constants/theme';

interface NodeImageProps {
  /** Node slug — artwork looks up assets/nodes/<slug>.<ext>. */
  slug?: string | null;
  /** Node/browse type — looks up assets/categories/<type>.<ext> when no slug,
   *  and drives the gradient + glyph fallback. */
  type?: string;
  /** Explicit artwork override (e.g. a named slot from assets/art/). Passing
   *  `null` means "no photo, use the gradient fallback". */
  source?: number | null;
  children?: React.ReactNode;
  style?: object | ViewStyle;
  /** Larger emblem (full-screen heroes) vs compact ornament (card art). */
  variant?: 'hero' | 'card';
  /** Optional ambient values forwarded to the fallback mandala art. */
  ambient?: ArtAmbient | null;
}

/**
 * Image-backed mythic art. When artwork exists (explicit source, node slug, or
 * category type) it renders the photo full-bleed; otherwise it transparently
 * falls back to MythicBackdrop — the aurora gradient + SVG mandala. A photo
 * that fails to load degrades to the same fallback, so imagery is an additive
 * layer only: every surface stays designed with or without assets.
 */
export default function NodeImage({
  slug,
  type = 'deity',
  source,
  children,
  style,
  variant = 'card',
  ambient,
}: NodeImageProps) {
  const resolved =
    source !== undefined ? source : slug ? nodeImageSource(slug) : categoryImageSource(type);
  const [failed, setFailed] = useState(false);

  if (!resolved || failed) {
    return (
      <MythicBackdrop type={type} variant={variant} style={style} ambient={ambient}>
        {children}
      </MythicBackdrop>
    );
  }

  const isHero = variant === 'hero';
  return (
    <View style={[styles.base, style]}>
      <Image
        source={resolved as ImageSourcePropType}
        resizeMode="cover"
        onError={() => setFailed(true)}
        style={StyleSheet.absoluteFill}
      />
      {children && isHero ? (
        <LinearGradient
          colors={gradients.inkFade}
          start={{ x: 0.5, y: 0.15 }}
          end={{ x: 0.5, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {children ? <View style={styles.content}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden' },
  content: { flex: 1 },
});