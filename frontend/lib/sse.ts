/**
 * Incremental Server-Sent Events parsing.
 *
 * SSE frames arrive as a text stream:
 *
 *   event: delta
 *   data: {"text":"..."}
 *   <blank line>
 *
 * `consumeSse` is a pure, stateless-over-its-input function: give it the newest
 * text you have (or the delta since the last call) and it returns every
 * *complete* frame found at the tail plus whatever trailing bytes belong to a
 * not-yet-finished frame. Callers keep that `rest` and prepend it next time.
 */

export interface SseEvent {
  event: string;
  data: string;
}

export interface SseResult {
  events: SseEvent[];
  rest: string;
}

const BLOCK_SEPARATOR = '\n\n';

/**
 * Parse the tail of `buffer` into finished frames. `buffer` is assumed to be a
 * newline-normalized (LF) slice of the cumulative response. Returns:
 *  - `events`: every frame completed by the end of `buffer`, oldest first;
 *  - `rest`: the trailing bytes of the last incomplete frame (callers must
 *    carry these over and prepend them to the next chunk).
 */
export function consumeSse(buffer: string): SseResult {
  const normalized = buffer.replace(/\r\n/g, '\n');
  const events: SseEvent[] = [];
  if (normalized.length === 0) return { events, rest: normalized };

  // Find where the last *complete* frame ends: the position just after the
  // final "\n\n" that terminates a frame. A frame is complete only when a
  // blank line has fully arrived.
  let boundary = 0;
  let searchFrom = 0;
  let idx = normalized.indexOf(BLOCK_SEPARATOR, searchFrom);
  while (idx !== -1) {
    boundary = idx + BLOCK_SEPARATOR.length;
    searchFrom = boundary;
    idx = normalized.indexOf(BLOCK_SEPARATOR, searchFrom);
  }

  const rest = normalized.slice(boundary);
  if (boundary === 0) return { events, rest };

  const consumed = normalized.slice(0, boundary);
  for (const block of consumed.split(BLOCK_SEPARATOR)) {
    const trimmed = block.trimEnd();
    if (trimmed.length === 0 || trimmed.startsWith(':')) continue; // comment/keep-alive
    let event = 'message';
    const dataLines: string[] = [];
    for (const line of trimmed.split('\n')) {
      if (line.startsWith(':')) continue; // SSE comment / keep-alive
      if (line.startsWith('event:')) {
        event = line.slice('event:'.length).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice('data:'.length).replace(/^ /, ''));
      }
    }
    events.push({ event, data: dataLines.join('\n') });
  }

  return { events, rest };
}