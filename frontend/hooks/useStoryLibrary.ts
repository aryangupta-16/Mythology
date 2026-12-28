import { useMemo } from 'react';
import { useQuery } from '@apollo/client';
import { GET_STORY_LIBRARY, type GetStoryLibraryResult, type StoryLibraryEntry } from '@/graphql/queries';

/**
 * The Immersive Story Reader's navigation spine. Loads every story once and
 * orders them in a stable reading order — grouped by source text, then by
 * title — so the reader can offer "continue to the next story" even though
 * story bodies carry no chapter structure.
 */
export function useStoryLibrary(): {
  entries: StoryLibraryEntry[];
  loading: boolean;
  indexOf: (slug: string | undefined) => number;
} {
  const { data, loading } = useQuery<GetStoryLibraryResult>(GET_STORY_LIBRARY);

  const entries = useMemo(() => {
    const list = data?.nodes ?? [];
    return [...list].sort((a, b) => {
      const textA = a.story?.sourceText?.title ?? '';
      const textB = b.story?.sourceText?.title ?? '';
      if (textA !== textB) return textA.localeCompare(textB);
      return a.title.localeCompare(b.title);
    });
  }, [data]);

  const indexOf = useMemo(
    () => (slug: string | undefined) => {
      if (!slug) return -1;
      return entries.findIndex((e) => e.slug === slug);
    },
    [entries],
  );

  return { entries, loading, indexOf };
}