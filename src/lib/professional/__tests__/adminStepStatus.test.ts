// @ts-ignore bun test runner types
import { describe, it, expect } from 'bun:test';
import { openProfileStepStatus, matchChatNote } from '../adminStepStatus';
const now = new Date('2026-12-05T12:00:00Z');
describe('openProfileStepStatus', () => {
  it('active trial completes the step', () => {
    const r = openProfileStepStatus({ status: 'requested' }, { status: 'active', approved_at: '2026-12-04T15:05:00Z', expires_at: '2026-12-11T15:05:00Z' }, now);
    expect(r.completed).toBe(true);
    expect(r.note).toContain('Contact trial active');
  });
  it('expired trial does not complete the step', () => {
    const r = openProfileStepStatus(null, { status: 'active', approved_at: '2026-11-20T00:00:00Z', expires_at: '2026-11-27T00:00:00Z' }, now);
    expect(r.completed).toBe(false);
    expect(r.note).toContain('expired');
  });
  it('paid Open profile completes the step', () => {
    expect(openProfileStepStatus({ status: 'active' }, null, now).completed).toBe(true);
  });
});
describe('matchChatNote', () => {
  it('counts taps and opens', () => {
    const n = matchChatNote([{ action_type: 'chat_with_family_click', created_at: '2026-12-05T10:00:00Z' }, { action_type: 'match_chat_opened', created_at: '2026-12-05T10:00:01Z' }]);
    expect(n).toContain('tapped 1x, chat opened 1x');
  });
});
