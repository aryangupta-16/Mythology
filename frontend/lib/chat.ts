import { consumeSse } from './sse';
import type { ChatMessage, Citation, Lang } from './store';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000').replace(/\/$/, '');

export type ChatErrorKind = 'offline' | 'busy' | 'limit' | 'stopped' | 'failed';
export class ChatError extends Error {
  constructor(public readonly kind: ChatErrorKind) {
    super(kind);
    this.name = 'ChatError';
  }
}

const HISTORY = 12;
const SILENCE_MS = 45_000;

/**
 * Sends the conversation and streams the reply. The server keeps nothing, so the
 * recent messages travel with every question. XMLHttpRequest is used because it
 * reports partial responses on both native and web.
 */
export function ask(messages: ChatMessage[], lang: Lang, onText: (soFar: string) => void) {
  const xhr = new XMLHttpRequest();
  let read = 0;
  let text = '';
  let sources: Citation[] = [];
  let finished = false;
  let settled = false;
  let timer: ReturnType<typeof setTimeout>;

  let resolve!: (v: { text: string; sources: Citation[] }) => void;
  let reject!: (e: ChatError) => void;
  const promise = new Promise<{ text: string; sources: Citation[] }>((a, b) => {
    resolve = a;
    reject = b;
  });
  const fail = (kind: ChatErrorKind) => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    reject(new ChatError(kind));
    xhr.abort();
  };
  const alive = () => {
    clearTimeout(timer);
    timer = setTimeout(() => fail('offline'), SILENCE_MS);
  };

  const take = () => {
    if (settled || xhr.status !== 200) return;
    alive();
    const fresh = (xhr.responseText ?? '').slice(read);
    const { events, rest } = consumeSse(fresh);
    read += fresh.length - rest.length;
    for (const e of events) {
      let data: { text?: string; sources?: Citation[] };
      try {
        data = JSON.parse(e.data);
      } catch {
        continue;
      }
      if (e.event === 'delta' && data.text) {
        text += data.text;
        onText(text);
      } else if (e.event === 'done') {
        finished = true;
        sources = data.sources ?? [];
      } else if (e.event === 'error') {
        fail('failed');
        return;
      }
    }
  };

  xhr.onprogress = take;
  xhr.onload = () => {
    if (xhr.status === 429) return fail('limit');
    if (xhr.status === 503) return fail('busy');
    take();
    if (!finished || !text) return fail('failed');
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    resolve({ text, sources });
  };
  xhr.onerror = () => fail('offline');
  xhr.open('POST', `${API_URL}/chat`);
  xhr.setRequestHeader('Content-Type', 'application/json');
  xhr.send(JSON.stringify({ lang, messages: messages.slice(-HISTORY).map((m) => ({ role: m.role, content: m.text })) }));
  alive();

  return { promise, stop: () => fail('stopped') };
}

/** Sends one AI answer for review. Only the question, the answer and the reason are sent. */
export async function report(question: string, answer: string, reason: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, answer, reason }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
