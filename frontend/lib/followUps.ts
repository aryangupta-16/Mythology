import type { Citation } from '@/api/chat';

/**
 * Deterministic follow-up suggestions for the chips shown under the last
 * assistant answer (A9). Kept short and store-friendly so the next turn stays
 * grounded: when the answer cited app content, the top suggestion names that
 * node; the rest are gentle continuations anyone can ask.
 */
export function buildFollowUpSuggestions(opts: {
  grounded?: boolean;
  citations?: Citation[];
}): string[] {
  const suggestions: string[] = [];
  if (opts.grounded && opts.citations && opts.citations.length > 0) {
    suggestions.push(`Tell me more about ${opts.citations[0].title}`);
  }
  suggestions.push('What is the spiritual significance of this?');
  suggestions.push('Can you share a related story or verse?');
  return suggestions.slice(0, 3);
}