/**
 * API endpoint configuration.
 *
 * The GraphQL and chat REST endpoints must point at the running
 * scripture-companion-backend. Defaults to the dev server on localhost:8000;
 * override with EXPO_PUBLIC_API_URL (a single origin serves both GraphQL
 * `/graphql` and chat `/chat`). Use the `.env` / `app.json` `extra` in a real
 * deployment.
 */
import Constants from 'expo-constants';

const explicit = process.env.EXPO_PUBLIC_API_URL;

// Allow override via app.json "extra": { "apiUrl": "https://..." }
const fromAppJson: string | undefined =
  (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl;

export const API_BASE_URL = explicit || fromAppJson || 'http://localhost:8001';

export const GRAPHQL_URL = `${API_BASE_URL}/graphql`;
export const CHAT_URL = `${API_BASE_URL}/chat`;
export const CHAT_STREAM_URL = `${API_BASE_URL}/chat/stream`;
export const CONVERSATIONS_URL = `${API_BASE_URL}/conversations`;
