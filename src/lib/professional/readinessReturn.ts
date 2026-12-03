// When a caregiver leaves the dashboard next-steps pop-up to do a step
// (upload documents, answer a screening set), we remember it so the step
// can send them back to the dashboard, where the pop-up reopens with the
// next step. Session-scoped so it never follows them to another visit.
const KEY = 'tavara_professional_readiness_return';
export const READINESS_DASHBOARD = '/dashboard/professional';

export const markReadinessReturn = () => {
  try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
};

/** Returns true (and clears the flag) when the caregiver came from the pop-up. */
export const consumeReadinessReturn = (): boolean => {
  try {
    const v = sessionStorage.getItem(KEY) === '1';
    if (v) sessionStorage.removeItem(KEY);
    return v;
  } catch { return false; }
};
