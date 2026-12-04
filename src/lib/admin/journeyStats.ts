/** Pure aggregation of cta_engagement_tracking rows for the admin User Journey command center. */
export interface JourneyEvent { action_type: string; created_at: string; session_id?: string | null; additional_data?: any }

const TT = 'America/Port_of_Spain';
const dayKey = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: TT });
const hourOf = (d: Date) => Number(d.toLocaleString('en-US', { timeZone: TT, hour: 'numeric', hour12: false })) % 24;
const dowOf = (d: Date) => ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(d.toLocaleDateString('en-US', { timeZone: TT, weekday: 'short' }));

export function computeJourneyStats(events: JourneyEvent[]) {
  const sorted = [...events].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const perDay = new Map<string, number>();
  const heat = Array.from({ length: 7 }, () => Array(24).fill(0) as number[]);
  const actions = new Map<string, number>();
  const pages = new Map<string, number>();
  const devices = new Map<string, number>();
  const sessions = new Set<string>();
  for (const e of sorted) {
    const d = new Date(e.created_at);
    const k = dayKey(d);
    perDay.set(k, (perDay.get(k) || 0) + 1);
    heat[dowOf(d)][hourOf(d)]++;
    actions.set(e.action_type, (actions.get(e.action_type) || 0) + 1);
    const path = e.additional_data?.path || e.additional_data?.page_path;
    if (path) pages.set(path, (pages.get(path) || 0) + 1);
    const dev = e.additional_data?.device_type;
    if (dev) devices.set(dev, (devices.get(dev) || 0) + 1);
    if (e.session_id) sessions.add(e.session_id);
  }
  const count = (t: string) => actions.get(t) || 0;
  const rank = (m: Map<string, number>, n: number) => [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(([name, value]) => ({ name, value }));
  const first = sorted[0]?.created_at ?? null;
  const last = sorted[sorted.length - 1]?.created_at ?? null;
  const spanDays = first && last ? Math.max(1, Math.ceil((+new Date(last) - +new Date(first)) / 86400000)) : 0;
  return {
    total: events.length,
    activeDays: perDay.size,
    sessions: sessions.size,
    spanDays,
    first, last,
    perDay: [...perDay.entries()].map(([day, value]) => ({ day: day.slice(5), value })),
    heat,
    heatMax: Math.max(1, ...heat.flat()),
    topActions: rank(actions, 10),
    topPages: rank(pages, 8),
    devices: rank(devices, 5),
    funnel: [
      { label: 'Viewed matches', value: count('family_matches_view') },
      { label: 'Tapped Chat with Family', value: count('chat_with_family_click') },
      { label: 'WhatsApp opened', value: count('match_chat_opened') },
    ],
    chatBlocked: count('match_chat_locked') + count('match_chat_no_number'),
  };
}
