/**
 * Hand-written TypeScript types matching the scripture-companion-backend
 * (Phase 2) GraphQL schema. Kept in sync with `graphql/queries.ts`.
 */

export type GQLNodeType =
  | 'deity'
  | 'story'
  | 'festival'
  | 'practice'
  | 'concept'
  | 'text'
  | 'verse'
  | 'temple';

export type GQLTextType = 'gita' | 'itihasa' | 'purana' | 'upanishad' | 'other';
export type GQLVerseUnitType = 'chapter' | 'section' | 'verse';

export interface NodeCore {
  id: string;
  slug: string;
  nodeType: GQLNodeType;
  title: string;
  subtitle: string | null;
  summary: string | null;
}

export interface DeityDetail {
  description: string | null;
  domain: string | null;
  aliases: (string | null)[] | null;
  primaryMantra: string | null;
  family: string | null;
  iconography: string | null;
  forms: string | null;
  temples: string | null;
}

export interface StoryDetail {
  body: string | null;
  sequenceNumber: number | null;
  sourceText: NodeCore | null;
}

export interface FestivalDetail {
  significance: string | null;
  calendarRule: string | null;
  region: string | null;
}

export interface PracticeStep {
  stepNumber: number;
  instruction: string;
}

export interface PracticeDetail {
  purpose: string | null;
  frequency: string | null;
  steps: PracticeStep[];
}

export interface ConceptDetail {
  description: string | null;
}

export interface TempleDetail {
  location: string | null;
  description: string | null;
  templeType: string | null;
}

export interface TextDetail {
  textType: GQLTextType;
  description: string | null;
}

export interface VerseDetail {
  unitType: GQLVerseUnitType;
  sequenceNumber: number;
  /** Original-language (Sanskrit/Devanagari) text, where available. */
  textContent: string | null;
  translation: string | null;
  commentary: string | null;
  sourceAttribution: string | null;
  text: NodeCore | null;
  parent: NodeCore | null;
}

export interface MantraOfTheDay {
  mantra: string;
  node: NodeCore;
}

export interface DailyFeature {
  date: string;
  verse: Node | null;
  mantra: MantraOfTheDay | null;
}

export type RelatedDirection = 'source_of' | 'target_of';

export interface RelatedNode {
  relationLabel: string;
  direction: RelatedDirection;
  node: NodeCore;
}

export interface NodeFilterOption {
  slug: string;
  title: string;
  count: number;
}

export interface Node extends NodeCore {
  deity: DeityDetail | null;
  story: StoryDetail | null;
  festival: FestivalDetail | null;
  practice: PracticeDetail | null;
  concept: ConceptDetail | null;
  text: TextDetail | null;
  verse: VerseDetail | null;
  temple: TempleDetail | null;
  related: RelatedNode[];
}
