import { consumeSse } from '../sse';

describe('consumeSse', () => {
  it('parses a single complete delta frame', () => {
    const { events, rest } = consumeSse('event: delta\ndata: {"text":"hi"}\n\n');
    expect(events).toEqual([{ event: 'delta', data: '{"text":"hi"}' }]);
    expect(rest).toBe('');
  });

  it('keeps an incomplete frame in rest for the next chunk', () => {
    const { events, rest } = consumeSse('event: delta\ndata: {"text":"par');
    expect(events).toEqual([]);
    expect(rest).toBe('event: delta\ndata: {"text":"par');

    const second = consumeSse(rest + 'tial"}\n\n');
    expect(second.events).toEqual([{ event: 'delta', data: '{"text":"partial"}' }]);
    expect(second.rest).toBe('');
  });

  it('parses every frame when several arrive in one chunk', () => {
    const { events } = consumeSse(
      'event: delta\ndata: {"text":"a"}\n\nevent: delta\ndata: {"text":"b"}\n\nevent: done\ndata: {"grounded":true}\n\n',
    );
    expect(events).toEqual([
      { event: 'delta', data: '{"text":"a"}' },
      { event: 'delta', data: '{"text":"b"}' },
      { event: 'done', data: '{"grounded":true}' },
    ]);
  });

  it('normalizes CRLF line endings', () => {
    const { events } = consumeSse('event: delta\r\ndata: {"text":"x"}\r\n\r\n');
    expect(events).toEqual([{ event: 'delta', data: '{"text":"x"}' }]);
  });

  it('ignores comment/keep-alive lines', () => {
    const { events } = consumeSse(': keep-alive\n\n');
    expect(events).toEqual([]);
  });

  it('defaults the event name to message and joins multi-line data', () => {
    const { events } = consumeSse('data: line one\ndata: line two\n\n');
    expect(events).toEqual([{ event: 'message', data: 'line one\nline two' }]);
  });
});