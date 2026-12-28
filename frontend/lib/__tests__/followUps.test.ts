import { buildFollowUpSuggestions } from '../followUps';

it('names the cited node first when the answer was grounded', () => {
  const suggestions = buildFollowUpSuggestions({
    grounded: true,
    citations: [{ node_id: 'n1', slug: 'krishna', title: 'Krishna', node_type: 'deity' }],
  });
  expect(suggestions[0]).toBe('Tell me more about Krishna');
  expect(suggestions.length).toBeLessThanOrEqual(3);
});

it('stays generic and short when the answer was not grounded', () => {
  const suggestions = buildFollowUpSuggestions({ grounded: false, citations: [] });
  expect(suggestions.length).toBeGreaterThanOrEqual(2);
  expect(suggestions[0]).not.toContain('Tell me more about');
  for (const s of suggestions) expect(s.length).toBeLessThanOrEqual(48);
});

it('never exceeds three suggestions', () => {
  const suggestions = buildFollowUpSuggestions({ grounded: true, citations: [
    { node_id: 'n1', slug: 'a', title: 'One', node_type: 'deity' },
    { node_id: 'n2', slug: 'b', title: 'Two', node_type: 'festival' },
  ] });
  expect(suggestions).toHaveLength(3);
});