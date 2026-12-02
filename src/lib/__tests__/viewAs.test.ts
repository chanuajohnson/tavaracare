// @ts-ignore bun test runner types
import { describe, it, expect } from "bun:test";
import { isBlockedWhileViewing } from '../admin/viewAs';

const base = 'https://cpdfmyemjrefnhddyrck.supabase.co';
describe('view-as look-only guard', () => {
  it('allows reads', () => {
    expect(isBlockedWhileViewing(`${base}/rest/v1/profiles?id=eq.1`, 'GET')).toBe(false);
    expect(isBlockedWhileViewing(`${base}/rest/v1/rpc/get_caregiver_vetting_details`, 'POST')).toBe(false);
  });
  it('blocks saves', () => {
    expect(isBlockedWhileViewing(`${base}/rest/v1/profiles?id=eq.1`, 'PATCH')).toBe(true);
    expect(isBlockedWhileViewing(`${base}/rest/v1/care_plans`, 'POST')).toBe(true);
    expect(isBlockedWhileViewing(`${base}/rest/v1/rpc/request_caregiver_match`, 'POST')).toBe(true);
    expect(isBlockedWhileViewing(`${base}/storage/v1/object/documents/a.pdf`, 'POST')).toBe(true);
  });
});
