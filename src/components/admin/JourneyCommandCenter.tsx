import { useMemo, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid } from "recharts";
import { computeJourneyStats, type JourneyEvent } from "@/lib/admin/journeyStats";

const C = { cyan: "hsl(var(--hud-cyan))", green: "hsl(var(--hud-green))", violet: "hsl(var(--hud-violet))", dim: "hsl(var(--hud-dim))", line: "hsl(var(--hud-line))", panel: "hsl(var(--hud-panel))" };
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const Panel = ({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) => (
  <section className={`relative rounded-lg border border-hud-line bg-hud-panel/80 p-4 shadow-[0_0_24px_-12px_hsl(var(--hud-cyan)/0.5)] ${className}`}>
    <span className="absolute left-0 top-0 h-3 w-3 border-l-2 border-t-2 border-hud-cyan" />
    <span className="absolute right-0 bottom-0 h-3 w-3 border-r-2 border-b-2 border-hud-cyan" />
    <h3 className="mb-3 font-mono text-[11px] uppercase tracking-[0.2em] text-hud-cyan">{title}</h3>
    {children}
  </section>
);

const Kpi = ({ label, value, tone = "text-hud-text" }: { label: string; value: React.ReactNode; tone?: string }) => (
  <div className="rounded-md border border-hud-line bg-hud-bg/60 p-3">
    <div className="font-mono text-[10px] uppercase tracking-widest text-hud-dim">{label}</div>
    <div className={`mt-1 font-mono text-2xl font-semibold tabular-nums ${tone}`}>{value}</div>
  </div>
);

const tip = { contentStyle: { background: C.panel, border: `1px solid ${C.line}`, fontFamily: "monospace", fontSize: 12 }, labelStyle: { color: C.cyan } };
const fmt = (iso: string | null) => iso ? new Date(iso).toLocaleString("en-TT", { timeZone: "America/Port_of_Spain", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "—";

export function JourneyCommandCenter({ events, labels }: { events: JourneyEvent[]; labels: Record<string, string> }) {
  const s = useMemo(() => computeJourneyStats(events), [events]);
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState<number | null>(null);
  const label = (a: string) => labels[a] ?? a.replace(/_/g, " ");
  const stream = events.filter(e => !filter || label(e.action_type).toLowerCase().includes(filter.toLowerCase()));
  const funnelMax = Math.max(1, ...s.funnel.map(f => f.value));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Kpi label="Events" value={s.total} tone="text-hud-cyan" />
        <Kpi label="Sessions" value={s.sessions} />
        <Kpi label="Active days" value={`${s.activeDays}/${s.spanDays}`} />
        <Kpi label="Chat taps" value={s.funnel[1].value} tone="text-hud-violet" />
        <Kpi label="Chats opened" value={s.funnel[2].value} tone="text-hud-green" />
        <Kpi label="Chats blocked" value={s.chatBlocked} tone={s.chatBlocked ? "text-hud-red" : "text-hud-text"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Activity / day" className="lg:col-span-2">
          <div className="h-48">
            <ResponsiveContainer>
              <AreaChart data={s.perDay}>
                <defs><linearGradient id="hudA" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.cyan} stopOpacity={0.6} /><stop offset="100%" stopColor={C.cyan} stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke={C.line} strokeDasharray="2 4" />
                <XAxis dataKey="day" stroke={C.dim} fontSize={10} fontFamily="monospace" />
                <YAxis stroke={C.dim} fontSize={10} fontFamily="monospace" allowDecimals={false} />
                <Tooltip {...tip} />
                <Area type="monotone" dataKey="value" name="events" stroke={C.cyan} fill="url(#hudA)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Chat with Family funnel">
          <div className="space-y-3">
            {s.funnel.map((f, i) => (
              <div key={f.label}>
                <div className="flex justify-between font-mono text-xs text-hud-text"><span>{f.label}</span><span className="tabular-nums">{f.value}</span></div>
                <div className="mt-1 h-2 rounded bg-hud-bg">
                  <div className="h-2 rounded" style={{ width: `${(f.value / funnelMax) * 100}%`, background: [C.cyan, C.violet, C.green][i] }} />
                </div>
              </div>
            ))}
            <p className="font-mono text-[11px] text-hud-dim">Last seen: <span className="text-hud-text">{fmt(s.last)}</span></p>
            <p className="font-mono text-[11px] text-hud-dim">First seen: <span className="text-hud-text">{fmt(s.first)}</span></p>
          </div>
        </Panel>
      </div>

      <Panel title="When they show up (Trinidad time, day × hour)">
        <div className="overflow-x-auto">
          <div className="min-w-[560px]">
            {s.heat.map((row, d) => (
              <div key={d} className="flex items-center gap-[2px] py-[1px]">
                <span className="w-9 font-mono text-[10px] text-hud-dim">{DAYS[d]}</span>
                {row.map((v, h) => (
                  <div key={h} title={`${DAYS[d]} ${h}:00 · ${v} events`} className="h-4 flex-1 rounded-[2px] border border-hud-line/40"
                    style={{ background: v ? `hsl(var(--hud-cyan) / ${0.15 + 0.85 * (v / s.heatMax)})` : "transparent" }} />
                ))}
              </div>
            ))}
            <div className="ml-9 flex justify-between font-mono text-[10px] text-hud-dim"><span>00</span><span>06</span><span>12</span><span>18</span><span>23</span></div>
          </div>
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Top actions">
          <div style={{ height: Math.max(160, s.topActions.length * 26) }}>
            <ResponsiveContainer>
              <BarChart data={s.topActions.map(a => ({ ...a, name: label(a.name) }))} layout="vertical" margin={{ left: 10 }}>
                <XAxis type="number" stroke={C.dim} fontSize={10} allowDecimals={false} />
                <YAxis type="category" dataKey="name" width={170} stroke={C.dim} fontSize={10} fontFamily="monospace" />
                <Tooltip {...tip} cursor={{ fill: "hsl(var(--hud-cyan) / 0.08)" }} />
                <Bar dataKey="value" name="events" fill={C.violet} radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Pages & devices">
          <ul className="space-y-1.5">
            {s.topPages.length === 0 && <li className="font-mono text-xs text-hud-dim">No page paths recorded</li>}
            {s.topPages.map(p => (
              <li key={p.name} className="flex items-center gap-2 font-mono text-xs">
                <span className="flex-1 truncate text-hud-text">{p.name}</span>
                <span className="h-1.5 w-24 rounded bg-hud-bg"><span className="block h-1.5 rounded bg-hud-cyan" style={{ width: `${(p.value / s.topPages[0].value) * 100}%` }} /></span>
                <span className="w-8 text-right tabular-nums text-hud-dim">{p.value}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            {s.devices.map(d => <span key={d.name} className="rounded border border-hud-line px-2 py-0.5 font-mono text-[11px] text-hud-green">{d.name} · {d.value}</span>)}
          </div>
        </Panel>
      </div>

      <Panel title={`Live event stream · ${stream.length}`}>
        <input value={filter} onChange={e => setFilter(e.target.value)} placeholder="filter events…"
          className="mb-3 w-full rounded border border-hud-line bg-hud-bg px-3 py-2 font-mono text-xs text-hud-text placeholder:text-hud-dim focus:border-hud-cyan focus:outline-none" />
        <div className="max-h-[480px] overflow-y-auto font-mono text-xs">
          {stream.slice(0, 300).map((e, i) => {
            const tone = e.action_type.includes("opened") ? "text-hud-green" : e.action_type.includes("locked") || e.action_type.includes("no_number") ? "text-hud-red" : e.action_type.includes("chat") ? "text-hud-violet" : "text-hud-text";
            return (
              <div key={i} className="border-b border-hud-line/40">
                <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center gap-3 py-1.5 text-left hover:bg-hud-cyan/5">
                  <span className="w-36 shrink-0 text-hud-dim">{fmt(e.created_at)}</span>
                  <span className={`flex-1 truncate ${tone}`}>{label(e.action_type)}</span>
                  <span className="hidden truncate text-hud-dim sm:block sm:w-40">{e.additional_data?.path ?? ""}</span>
                </button>
                {open === i && <pre className="overflow-x-auto bg-hud-bg p-2 text-[11px] text-hud-green">{JSON.stringify(e.additional_data, null, 2)}</pre>}
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
