import { useQuery } from '@apollo/client';
import { GET_NODE, type GetNodeResult } from '@/graphql/queries';
import type { Node } from '@/graphql/types';

export function useNode(slug: string) {
  return useQuery<GetNodeResult>(GET_NODE, {
    variables: { slug },
    skip: !slug,
  });
}

export function useNodeBySlug(slug: string): { node: Node | null; loading: boolean; error?: Error } {
  const { data, loading, error } = useNode(slug);
  return { node: data?.node ?? null, loading, error };
}
