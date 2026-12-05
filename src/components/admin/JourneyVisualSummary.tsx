import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { milestoneLabel } from "@/lib/matching/milestones";
import { Trophy } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { UserPlus, Eye, MousePointerClick, MessageCircle, Lock, Search, Compass, Smartphone, Monitor, AlertTriangle } from "lucide-react";

interface UserProfile { full_name: string | null; role: string | null; avatar_url: string | null }
interface JourneyEvent { action_type: string; created_at: string; additional_data: any }
interface Props { journeyData: JourneyEvent[]; userProfile: UserProfile | null; userId?: string }

type Kind = "signup" | "matches" | "detail" | "chat_tap" | "chat_open" | "chat_locked" | "browse" | "other";

/** Groups raw tracking into the moments an admin actually acts on. */
function kindOf(a: string): Kind {
  if (a.includes("registration")) return "signup";
  if (a === "family_matches_view" || a === "unlock_more_matches_click") return "matches";
  if (a.includes("match_modal")) return "detail";
  if (a === "chat_with_family_click" || a === "chat_with_caregiver_click") return "chat_tap";
  if (a === "match_chat_opened") return "chat_open";
  if (a === "match_chat_locked" || a === "match_chat_no_number") return "chat_locked";
  if (a.includes("urgent_") || a.includes("page_view")) return "browse";
  return "other";
}

const KIND: Record<Kind, { label: string; tone: string; Icon: any }> = {
  signup: { label: "Signed up / profile", tone: "text-hud-cyan border-hud-cyan", Icon: UserPlus },
  matches: { label: "Checked matches", tone: "text-hud-violet border-hud-violet", Icon: Eye },
  detail: { label: "Opened a match", tone: "text-hud-amber border-hud-amber", Icon: MousePointerClick },
  chat_tap: { label: "Tapped Chat", tone: "text-hud-green border-hud-green", Icon: MessageCircle },
  chat_open: { label: "WhatsApp opened", tone: "text-hud-green border-hud-green", Icon: MessageCircle },
  chat_locked: { label: "Chat blocked", tone: "text-hud-red border-hud-red", Icon: Lock },
  browse: { label: "Browsed listings", tone: "text-hud-dim border-hud-line", Icon: Search },
  other: { label: "Other", tone: "text-hud-dim border-hud-line", Icon: Compass },
};

const tt = (d: Date, withTime = false) =>
  d.toLocaleString("en-US", { timeZone: "America/Port_of_Spain", month: "short", day: "numeric", ...(withTime ? { hour: "numeric", minute: "2-digit" } : {}) });
const dayKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "America/Port_of_Spain" });
const deviceOf = (e: JourneyEvent) => e.additional_data ? `${e.additional_data.os ?? "?"} · ${e.additional_data.browser ?? "?"}` : "unknown";
const initials = (n: string | null) => (n ? n.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) : "?");

export const JourneyVisualSummary = ({ journeyData, userProfile, userId }: Props) => {
  const milestones = useQuery({
    queryKey: ["admin-match-milestones", userId], enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("match_milestones").select("id,milestone,note,created_at,other_id").eq("user_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return data as { id: string; milestone: string; note: string | null; created_at: string; other_id: string | null }[];
    },
  });
  const s = useMemo(() => {
    const sorted = [...journeyData].sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at));
    if (!sorted.length) return null;
    const count = (k: Kind) => sorted.filter(e => kindOf(e.action_type) === k).length;

    // Main device = most used; taps from a different device are flagged (often admin testing).
    const devCounts = new Map<string, number>();
    sorted.forEach(e => devCounts.set(deviceOf(e), (devCounts.get(deviceOf(e)) ?? 0) + 1));
    const mainDevice = [...devCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "unknown";

    const days = new Map<string, Map<Kind, number>>();
    sorted.forEach(e => {
      const k = dayKey(new Date(e.created_at));
      const m = days.get(k) ?? new Map(); m.set(kindOf(e.action_type), (m.get(kindOf(e.action_type)) ?? 0) + 1); days.set(k, m);
    });

    const taps = sorted.filter(e => kindOf(e.action_type) === "chat_tap").reverse();
    const first = new Date(sorted[0].created_at), last = new Date(sorted[sorted.length - 1].created_at);
    const idleDays = Math.floor((Date.now() - +last) / 86400000);
    return {
      first, last, idleDays, mainDevice, taps, days: [...days.entries()].reverse(),
      funnel: [
        { label: "Match checks", v: count("matches") },
        { label: "Match opened", v: count("detail") },
        { label: "Chat taps", v: count("chat_tap") },
        { label: "WhatsApp opened", v: count("chat_open") },
      ],
      blocked: count("chat_locked"), opened: count("chat_open"), tapsN: count("chat_tap"), activeDays: days.size,
    };
  }, [journeyData]);

  if (!s) return null;

  const story = [
    `Joined ${tt(s.first)}, active on ${s.activeDays} day${s.activeDays === 1 ? "" : "s"}, last seen ${s.idleDays === 0 ? "today" : `${s.idleDays}d ago`} (${tt(s.last, true)}).`,
    s.funnel[0].v > 0 ? `Checked matches ${s.funnel[0].v}x and opened a match ${s.funnel[1].v}x.` : "Has not looked at matches yet.",
    s.tapsN > 0
      ? `Tapped Chat ${s.tapsN}x; WhatsApp opened ${s.opened}x${s.blocked ? `, blocked ${s.blocked}x` : ""}.`
      : "Has not tried to contact anyone.",
  ];
  const next = s.tapsN > 0 && s.opened === 0
    ? "Wants to talk but no chat has opened. Check their access and the match's WhatsApp number, then follow up."
    : s.idleDays >= 3 ? `Quiet for ${s.idleDays} days. A nudge is worth sending.`
    : s.funnel[0].v > 20 && s.funnel[1].v < 3 ? "Keeps checking matches without opening any. Their matches may not fit."
    : "Engaged. Keep an eye on chat outcomes.";

  const max = Math.max(1, ...s.funnel.map(f => f.v));

  return (
    <section className="relative mb-6 rounded-lg border border-hud-line bg-hud-panel/80 p-5 text-hud-text shadow-[0_0_24px_-12px_hsl(var(--hud-cyan)/0.5)]">
      <span className="absolute left-0 top-0 h-3 w-3 border-l-2 border-t-2 border-hud-cyan" />
      <span className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-hud-cyan" />

      <div className="flex flex-wrap items-center gap-3">
        <Avatar className="h-10 w-10 border border-hud-cyan">
          <AvatarImage src={userProfile?.avatar_url || undefined} />
          <AvatarFallback className="bg-hud-bg font-mono text-xs text-hud-cyan">{initials(userProfile?.full_name ?? null)}</AvatarFallback>
        </Avatar>
        <span className="text-lg font-semibold">{userProfile?.full_name || "Unknown user"}</span>
        {userProfile?.role && <span className="rounded border border-hud-cyan/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-hud-cyan">{userProfile.role}</span>}
        <span className="flex items-center gap-1 font-mono text-[11px] text-hud-dim">
          {s.mainDevice.toLowerCase().includes("android") || s.mainDevice.toLowerCase().includes("ios") ? <Smartphone className="h-3.5 w-3.5" /> : <Monitor className="h-3.5 w-3.5" />}
          usual device: {s.mainDevice}
        </span>
        <span className="font-mono text-[11px] text-hud-dim">{journeyData.length} events</span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="space-y-2 lg:col-span-2">
          <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-hud-cyan">The story so far</h3>
          {story.map((l, i) => <p key={i} className="text-sm leading-relaxed">{l}</p>)}
          <div className="mt-2 flex items-start gap-2 rounded-md border border-hud-amber/50 bg-hud-amber/10 p-3 text-sm text-hud-amber">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /><span><b>What to do:</b> {next}</span>
          </div>
        </div>
        <div>
          <h3 className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-hud-cyan">Path to a conversation</h3>
          <div className="space-y-2">
            {s.funnel.map(f => (
              <div key={f.label}>
                <div className="flex justify-between font-mono text-[11px] text-hud-dim"><span>{f.label}</span><span className="text-hud-text">{f.v}</span></div>
                <div className="h-1.5 rounded bg-hud-bg"><div className="h-1.5 rounded bg-hud-cyan" style={{ width: `${(f.v / max) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5">
        <h3 className="mb-2 flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.2em] text-hud-green"><Trophy className="h-3.5 w-3.5" />Match milestones</h3>
        {milestones.data?.length ? (
          <ul className="space-y-1">
            {milestones.data.map(m => (
              <li key={m.id} className="rounded border border-hud-green/40 bg-hud-green/10 p-2 text-sm">
                <span className="font-semibold text-hud-green">{milestoneLabel(m.milestone)}</span>
                <span className="ml-2 font-mono text-[11px] text-hud-dim">{tt(new Date(m.created_at), true)}{m.other_id ? ` · match ${m.other_id.slice(0, 8)}` : ""}</span>
                {m.note && <p className="mt-0.5 text-xs text-hud-text">{m.note}</p>}
              </li>
            ))}
          </ul>
        ) : <p className="text-xs text-hud-dim">None recorded yet. They can record these on their match cards.</p>}
      </div>

      {s.taps.length > 0 && (
        <div className="mt-5">
          <h3 className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-hud-cyan">Chat taps</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] font-mono text-[11px]">
              <thead className="text-hud-dim"><tr><th className="py-1 text-left">When (TT)</th><th className="text-left">Device</th><th className="text-left">Match</th></tr></thead>
              <tbody>
                {s.taps.slice(0, 8).map((t, i) => {
                  const dev = deviceOf(t), other = dev !== s.mainDevice;
                  return (
                    <tr key={i} className="border-t border-hud-line">
                      <td className="py-1">{tt(new Date(t.created_at), true)}</td>
                      <td className={other ? "text-hud-amber" : ""}>{dev}{other && " · not their usual device (possibly admin)"}</td>
                      <td className="text-hud-dim">{String(t.additional_data?.family_id ?? t.additional_data?.other_id ?? "").slice(0, 8) || "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-5">
        <h3 className="mb-2 font-mono text-[11px] uppercase tracking-[0.2em] text-hud-cyan">Day by day</h3>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {s.days.slice(0, 14).map(([day, kinds]) => (
            <div key={day} className="min-w-[150px] rounded-md border border-hud-line bg-hud-bg/60 p-2">
              <div className="mb-1 font-mono text-[11px] text-hud-text">{tt(new Date(`${day}T12:00:00`))}</div>
              {[...kinds.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => {
                const c = KIND[k]; const I = c.Icon;
                return <div key={k} className={`flex items-center gap-1 font-mono text-[10px] ${c.tone.split(" ")[0]}`}><I className="h-3 w-3" />{c.label} ×{n}</div>;
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
