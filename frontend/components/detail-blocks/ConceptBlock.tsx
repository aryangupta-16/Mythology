import type { Node } from '@/graphql/types';
import { BlockSection, Field } from './shared';

export default function ConceptBlock({ node }: { node: Node }) {
  const c = node.concept;
  if (!c) return null;
  return (
    <BlockSection title="Concept">
      <Field label="Description">{c.description}</Field>
    </BlockSection>
  );
}
