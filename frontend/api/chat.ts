import { CHAT_STREAM_URL, CHAT_URL, CONVERSATIONS_URL } from './config';
import { consumeSse } from '@/lib/sse';

// --- Types mirroring the Phase 3/4 chat REST API -----------------------------

export interface Citation {
  node_id: string;
  slug: string;
  title: string;
  node_type: string;
}

export interface ChatResponse {
  conversation_id: string;
  message: string;
  grounded: boolean;
  citations: Citation[];
  best_similarity: number;
  mode: 'factual' | 'conversational';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  grounded: boolean;
  cited_node_ids: string[];
  citations?: Citation[];
  created_at: string;
}

export interface Conversation {
  id: string;
  session_id: string;
  messages: ChatMessage[];
}

/** One row of GET /conversations — used by the "past chats" history screen. */
export interface ConversationSummary {
  id: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  last_message: string;
  last_message_role: string;
}

/** Error carrying the HTTP status so callers can branch on it (e.g. a 404 from
 * a stale conversation id stored on the device). */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Signals a request that gave up waiting (client-side timeout). */
export class TimeoutError extends Error {
  constructor() {
    super('The request timed out. Please try again.');
    this.name = 'TimeoutError';
  }
}

/** Aborts fetch after `ms`. Returns a (signal, cancel) pair. */
function withTimeout(ms: number): { signal: AbortSignal; cancel: () => void } {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  return { signal: controller.signal, cancel: () => clearTimeout(timer) };
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const { signal, cancel } = withTimeout(20_000);
  let res: Response;
  try {
    res = await fetch(url, {
      ...init,
      signal,
      headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
    });
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new TimeoutError();
    }
    // Network-level failure (offline, DNS, refused, timeout): surface as a
    // friendly, retryable error rather than a TypeError crash.
    throw new ApiError('Could not reach the server. Check your connection and try again.', 0);
  } finally {
    cancel();
  }
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new ApiError(`Request failed (${res.status}): ${body}`, res.status);
  }
  return res.json() as Promise<T>;
}

/** Fetches with a single automatic retry on transient failures (network
 * errors and 5xx), which makes chat resilient to flaky connections. */
async function fetchJsonWithRetry<T>(url: string, init?: RequestInit): Promise<T> {
  try {
    return await fetchJson<T>(url, init);
  } catch (err) {
    const transient =
      err instanceof ApiError &&
      (err.status === 0 || err.status === 502 || err.status === 503 || err.status === 504);
    if (!transient) throw err;
    return fetchJson<T>(url, init);
  }
}

export function postChat(
  message: string,
  conversationId: string | null,
  deviceId: string | null,
): Promise<ChatResponse> {
  const body: Record<string, unknown> = { message };
  if (conversationId) body.conversation_id = conversationId;
  if (deviceId) body.device_id = deviceId;
  return fetchJsonWithRetry<ChatResponse>(CHAT_URL, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function getConversation(conversationId: string): Promise<Conversation> {
  return fetchJson<Conversation>(`${CONVERSATIONS_URL}/${conversationId}`);
}

export function deleteConversation(conversationId: string): Promise<void> {
  return fetchJson<void>(`${CONVERSATIONS_URL}/${conversationId}`, { method: 'DELETE' });
}

/** Device-scoped conversation history, newest activity first. */
export function listConversations(deviceId: string): Promise<ConversationSummary[]> {
  return fetchJson<ConversationSummary[]>(
    `${CONVERSATIONS_URL}?device_id=${encodeURIComponent(deviceId)}`,
  );
}

/** Re-answer the conversation's last question (the old exchange is replaced).
 * Returns the same shape as POST /chat. */
export function regenerateAnswer(
  conversationId: string,
  deviceId: string | null,
): Promise<ChatResponse> {
  return fetchJsonWithRetry<ChatResponse>(
    `${CONVERSATIONS_URL}/${conversationId}/regenerate`,
    {
      method: 'POST',
      body: JSON.stringify(deviceId ? { device_id: deviceId } : {}),
    },
  );
}

export interface StreamChatCall {
  /** Resolves with the final ChatResponse when the server emits `done`. */
  promise: Promise<ChatResponse>;
  /** Stops the stream (aborts the connection) — the promise rejects with a
   * status-0 ApiError which callers that initiated the stop can ignore. */
  cancel: () => void;
}

/** Streams one chat answer token-by-token over Server-Sent Events.
 *
 * Transport is XMLHttpRequest because React Native's fetch() cannot stream
 * response bodies; XHR surfaces `onprogress` with the growing `responseText`
 * on both native and web. Behaviour matches POST /chat exactly: same identity
 * requirements, same 400/404/429/503 (raised before any delta), and `done`
 * delivers the full ChatResponse (citations + grounding) after all deltas.
 */
export function streamChat(
  message: string,
  conversationId: string | null,
  deviceId: string | null,
  onDelta: (text: string) => void,
): StreamChatCall {
  const body: Record<string, unknown> = { message };
  if (conversationId) body.conversation_id = conversationId;
  if (deviceId) body.device_id = deviceId;

  let resolvePromise!: (value: ChatResponse) => void;
  let rejectPromise!: (reason: unknown) => void;
  const promise = new Promise<ChatResponse>((resolve, reject) => {
    resolvePromise = resolve;
    rejectPromise = reject;
  });

  const xhr = new XMLHttpRequest();
  let settled = false;
  let cancelled = false;
  let final: ChatResponse | null = null;
  let consumedUntil = 0;

  const finish = (value: ChatResponse) => {
    if (settled) return;
    settled = true;
    clearTimeout(watchdog);
    resolvePromise(value);
  };
  const fail = (reason: unknown) => {
    if (settled) return;
    settled = true;
    clearTimeout(watchdog);
    rejectPromise(reason);
  };

  const processEvents = () => {
    if (cancelled) return;
    const full = xhr.responseText ?? '';
    const newText = full.slice(consumedUntil);
    const { events, rest } = consumeSse(newText);
    consumedUntil += newText.length - rest.length;
    for (const ev of events) {
      if (ev.event === 'delta') {
        try {
          const text = (JSON.parse(ev.data) as { text?: string }).text ?? '';
          if (text) onDelta(text);
        } catch {
          // ignore malformed delta
        }
      } else if (ev.event === 'done') {
        try {
          final = JSON.parse(ev.data) as ChatResponse;
        } catch {
          // ignore malformed done payload
        }
      } else if (ev.event === 'error') {
        let detail = 'The companion hit an error mid-reply. Please try again.';
        try {
          detail = (JSON.parse(ev.data) as { detail?: string }).detail ?? detail;
        } catch {
          // keep the default
        }
        fail(new ApiError(detail, 500));
        cancelled = true;
        xhr.abort();
      }
    }
  };

  xhr.onprogress = processEvents;
  xhr.onload = () => {
    processEvents();
    if (settled) return;
    const status = xhr.status;
    if (status >= 200 && status < 400) {
      if (final) {
        finish(final);
      } else {
        fail(new ApiError(`Request finished without a done event (${status}).`, status));
      }
    } else {
      // Plain JSON error body (identity/rate-limit/validation failures).
      let detail = `Request failed (${status})`;
      try {
        const parsed = JSON.parse(xhr.responseText ?? '') as { detail?: string };
        detail = parsed.detail ?? detail;
      } catch {
        // not JSON — keep the generic message
      }
      fail(new ApiError(detail, status));
    }
  };
  xhr.onerror = () => {
    if (cancelled) return;
    fail(new ApiError('Could not reach the companion. Check your connection and try again.', 0));
  };
  xhr.onabort = () => {
    if (!settled) {
      fail(new ApiError('The reply was stopped.', 0));
    }
  };
  xhr.ontimeout = () => fail(new TimeoutError());

  // No fixed deadline (long answers legitimately outlive one): the watchdog
  // only catches a silent, dead connection.
  const watchdog = setTimeout(() => {
    if (!settled) {
      fail(new TimeoutError());
      xhr.abort();
    }
  }, 120_000);

  xhr.timeout = 0;
  xhr.open('POST', CHAT_STREAM_URL, true);
  xhr.setRequestHeader('Content-Type', 'application/json');
  xhr.send(JSON.stringify(body));

  return {
    promise,
    cancel: () => {
      if (settled) return;
      cancelled = true;
      xhr.abort();
    },
  };
}