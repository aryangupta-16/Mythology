import { gql } from '@apollo/client';
import type { DailyFeature, Node, NodeCore, NodeFilterOption } from './types';

// Matches scripture-companion-backend (Phase 2) schema exactly.
// Node discardinator fields: deity/text/story/festival/practice/concept/verse.

export const NODE_FRAGMENT = gql`
  fragment NodeCore on Node {
    id
    slug
    nodeType
    title
    subtitle
    summary
  }
`;

export const RELATED_FIELDS = gql`
  fragment RelatedFields on Node {
    related {
      relationLabel
      direction
      node {
        id
        slug
        nodeType
        title
        subtitle
        summary
      }
    }
  }
`;

export const GET_NODE = gql`
  query GetNode($slug: String!) {
    node(slug: $slug) {
      ...NodeCore
      deity {
        description
        domain
        aliases
        primaryMantra
        family
        iconography
        forms
        temples
      }
      story {
        body
        sequenceNumber
        sourceText {
          ...NodeCore
        }
      }
      festival {
        significance
        calendarRule
        region
      }
      practice {
        purpose
        frequency
        steps {
          stepNumber
          instruction
        }
      }
      concept {
        description
      }
      temple {
        location
        description
        templeType
      }
      text {
        textType
        description
      }
      verse {
        unitType
        sequenceNumber
        textContent
        translation
        commentary
        text {
          ...NodeCore
        }
        parent {
          ...NodeCore
        }
      }
      ...RelatedFields
    }
  }
  ${NODE_FRAGMENT}
  ${RELATED_FIELDS}
`;

export const GET_NODES_BY_TYPE = gql`
  query GetNodesByType($nodeType: GQLNodeType!, $linkedTo: String, $limit: Int = 50, $offset: Int = 0) {
    nodes(nodeType: $nodeType, linkedTo: $linkedTo, limit: $limit, offset: $offset) {
      ...NodeCore
    }
  }
  ${NODE_FRAGMENT}
`;

export const GET_FILTER_OPTIONS = gql`
  query GetFilterOptions($nodeType: GQLNodeType!) {
    filterOptions(nodeType: $nodeType) {
      slug
      title
      count
    }
  }
`;

export const SEARCH_NODES = gql`
  query SearchNodes($search: String!, $limit: Int = 30) {
    nodes(search: $search, limit: $limit) {
      ...NodeCore
    }
  }
  ${NODE_FRAGMENT}
`;

export const GET_DAILY_FEATURE = gql`
  query GetDailyFeature($date: String!) {
    dailyFeature(date: $date) {
      date
      verse {
        ...NodeCore
        verse {
          textContent
          translation
          text {
            ...NodeCore
          }
        }
      }
      mantra {
        mantra
        node {
          ...NodeCore
        }
      }
    }
  }
  ${NODE_FRAGMENT}
`;

// The full story library, used by the Immersive Story Reader to build the
// prev/next reading-order chain (grouped by source text, then title).
export const GET_STORY_LIBRARY = gql`
  query GetStoryLibrary($limit: Int = 100) {
    nodes(nodeType: story, limit: $limit) {
      ...NodeCore
      story {
        sourceText {
          ...NodeCore
        }
      }
    }
  }
  ${NODE_FRAGMENT}
`;

// --- Typed results ----------------------------------------------------------

export interface GetNodeResult {
  node: Node | null;
}

export interface GetDailyFeatureResult {
  dailyFeature: DailyFeature;
}

export interface StoryLibraryEntry extends NodeCore {
  story: { sourceText: NodeCore | null } | null;
}

export interface GetStoryLibraryResult {
  nodes: StoryLibraryEntry[];
}

export interface GetNodesByTypeResult {
  nodes: NodeCore[];
}

export interface GetFilterOptionsResult {
  filterOptions: NodeFilterOption[];
}

export interface SearchNodesResult {
  nodes: NodeCore[];
}
