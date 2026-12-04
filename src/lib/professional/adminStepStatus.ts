/** Admin journey summaries for the optional Open profile / contact trial step and match chat activity. */
export interface OpenProfileRow { status?: string | null; paid_at?: string | null; activated_at?: string | null }
export interface TrialRow { status?: string | null; approved_at?: string | null; expires_at?: string | null; requested_at?: string | null }

const fmt = (iso?: string | null) => iso ? new Date(iso).toLocaleDateString('en-TT', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Port_of_Spain' }) : '';

export function openProfileStepStatus(op: OpenProfileRow | null, trial: TrialRow | null, now = new Date()): { completed: boolean; note: string } {
  const parts: string[] = [];
  const opActive = op?.status === 'active';
  if (opActive) parts.push('Plan: Open profile (paid, active)');
  else if (op?.status === 'requested') parts.push('Open profile requested, awaiting payment confirmation');
  else if (op?.status) parts.push(`Open profile: ${op.status}`);
  else parts.push('Plan: Free (no Open profile)');

  let trialActive = false;
  if (trial?.status === 'active' && trial.expires_at) {
    const exp = new Date(trial.expires_at);
    if (exp > now && (!trial.approved_at || new Date(trial.approved_at) <= now)) {
      trialActive = true;
      parts.push(`Contact trial active until ${fmt(trial.expires_at)}`);
    } else parts.push(`Contact trial expired ${fmt(trial.expires_at)}`);
  } else if (trial?.status === 'requested') parts.push('Contact trial requested, awaiting admin approval');
  else if (trial?.status) parts.push(`Contact trial: ${trial.status}`);

  return { completed: opActive || trialActive, note: parts.join(' · ') };
}

export interface ChatEvent { action_type: string; created_at: string }
export function matchChatNote(events: ChatEvent[]): string {
  const taps = events.filter(e => e.action_type === 'chat_with_family_click');
  if (taps.length === 0) return 'Chat with Family: not tapped yet';
  const latest = [...events].sort((a, b) => b.created_at.localeCompare(a.created_at))[0];
  const label: Record<string, string> = {
    chat_with_family_click: 'tapped',
    match_chat_opened: 'WhatsApp opened with the match',
    match_chat_locked: 'saw the locked screen',
    match_chat_no_number: 'match has no WhatsApp number',
  };
  const opened = events.filter(e => e.action_type === 'match_chat_opened').length;
  return `Chat with Family: tapped ${taps.length}x, chat opened ${opened}x · last: ${label[latest.action_type] ?? latest.action_type} on ${fmt(latest.created_at)}`;
}
