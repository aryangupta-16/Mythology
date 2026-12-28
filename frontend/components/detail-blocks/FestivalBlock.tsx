import type { Node } from '@/graphql/types';
import { BlockSection, Field } from './shared';

export default function FestivalBlock({ node }: { node: Node }) {
  const f = node.festival;
  if (!f) return null;
  return (
    <BlockSection title="Festival">
      <Field label="Significance">{f.significance}</Field>
      <Field label="Calendar rule">{f.calendarRule}</Field>
      <Field label="Region">{f.region}</Field>
    </BlockSection>
  );
}
