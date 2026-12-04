// @ts-ignore bun test runner types
import { expect, test } from 'bun:test';
import { computeJourneyStats } from '../journeyStats';
test('counts chat funnel and active days', () => {
  const s = computeJourneyStats([
    { action_type: 'family_matches_view', created_at: '2026-12-03T15:00:00Z', session_id: 'a' },
    { action_type: 'chat_with_family_click', created_at: '2026-12-04T15:00:00Z', session_id: 'b' },
    { action_type: 'match_chat_locked', created_at: '2026-12-04T15:00:01Z', session_id: 'b' },
  ]);
  expect(s.total).toBe(3);
  expect(s.activeDays).toBe(2);
  expect(s.sessions).toBe(2);
  expect(s.funnel.map(f => f.value)).toEqual([1, 1, 0]);
  expect(s.chatBlocked).toBe(1);
});
