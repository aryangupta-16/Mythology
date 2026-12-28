import { artImages, categoryImages, nodeImages } from '@/assets/generated/catalog';

/**
 * Runtime lookup for user-supplied artwork. Returns the Metro asset id for a
 * node slug / browse category / named art slot, or null when no artwork exists
 * yet — callers fall back to the generated gradient + glyph art. Regenerate the
 * catalog with `npm run gen:assets` after dropping files into assets/.
 */
export function nodeImageSource(slug: string): number | null {
  return (nodeImages as Record<string, number>)[slug] ?? null;
}

export function categoryImageSource(type: string): number | null {
  return (categoryImages as Record<string, number>)[type] ?? null;
}

export function artImageSource(key: string): number | null {
  return (artImages as Record<string, number>)[key] ?? null;
}