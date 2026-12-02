// Admin "View as" (look only). Lets an admin see a user's dashboard as they see it.
// Only the admin's own browser changes: database permissions still apply server-side,
// and every save request is blocked while viewing.
export interface ViewAsTarget {
  userId: string;
  role: string;
  name: string;
  email?: string;
}

const KEY = 'tavara_admin_view_as';

export const getViewAs = (): ViewAsTarget | null => {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ViewAsTarget) : null;
  } catch {
    return null;
  }
};

export const dashboardPathForRole = (role: string) =>
  role === 'family' ? '/dashboard/family'
  : role === 'professional' ? '/dashboard/professional'
  : '/dashboard/community';

export const startViewAs = (target: ViewAsTarget) => {
  sessionStorage.setItem(KEY, JSON.stringify(target));
  window.location.assign(dashboardPathForRole(target.role));
};

export const stopViewAs = () => {
  sessionStorage.removeItem(KEY);
  window.location.assign('/dashboard/admin');
};

// Reads allowed while viewing: GET/HEAD, auth token refresh, and read-style RPCs.
const READ_RPC = /\/rest\/v1\/rpc\/(get_|is_|has_|check_|can_|list_|count_|calculate_)/;

export const isBlockedWhileViewing = (url: string, method: string): boolean => {
  const m = method.toUpperCase();
  if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS') return false;
  if (!/supabase\.co|\/rest\/v1\/|\/storage\/v1\/|\/functions\/v1\//.test(url)) return false;
  if (url.includes('/auth/v1/')) return false;
  if (READ_RPC.test(url)) return false;
  return true;
};

let installed = false;
export const installViewAsGuard = () => {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const original = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    if (getViewAs()) {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const method = init?.method || (input instanceof Request ? input.method : 'GET');
      if (isBlockedWhileViewing(url, method)) {
        window.dispatchEvent(new CustomEvent('tavara:view-as-blocked'));
        return new Response(JSON.stringify({ message: 'Look-only mode: saving is turned off while viewing as this user.' }), {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }
    return original(input as RequestInfo, init);
  };
};
