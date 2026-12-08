import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { projectGeo, TRINIDAD_OUTLINE, TOBAGO_OUTLINE, TOWN_COORDS, REGION_COORDS } from "@/lib/reel/geo";
import { toPlace, regionSummary, type Person } from "@/lib/coverage/coverage";

const LAYERS = {
  caregivers: { label: "Registered caregivers", color: "#38bdf8", test: (p: Person) => p.kind === "caregiver" },
  verified: { label: "Verified caregivers", color: "#a78bfa", test: (p: Person) => p.kind === "caregiver" && p.flags.verified },
  available: { label: "Available caregivers", color: "#22c55e", test: (p: Person) => p.kind === "caregiver" && p.flags.available },
  families: { label: "Registered families", color: "#f59e0b", test: (p: Person) => p.kind === "family" },
  unmatched: { label: "Unmatched families", color: "#ef4444", test: (p: Person) => p.kind === "family" && !p.flags.matched },
  matched: { label: "Matched families", color: "#14b8a6", test: (p: Person) => p.kind === "family" && p.flags.matched },
} as const;
type LayerKey = keyof typeof LAYERS;
const VERIFIED = ["verified", "approved", "passed", "cleared", "completed"];
const path = (o: readonly (readonly [number, number])[]) => o.map((c, i) => `${i ? "L" : "M"}${projectGeo(c).join(",")}`).join(" ") + "Z";
const pointFor = (p: Person) => {
  const t = TOWN_COORDS.find(([n]) => n === p.place.town)?.[1] ?? (p.place.region ? REGION_COORDS[p.place.region] : null);
  return t ? projectGeo(t) : null;
};

export default function CareCoverageMapPage() {
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [on, setOn] = useState<Record<LayerKey, boolean>>({ caregivers: false, verified: false, available: true, families: false, unmatched: true, matched: false });
  const [view, setView] = useState<"markers" | "heat" | "regions">("markers");
  const [travel, setTravel] = useState(false);
  const [gaps, setGaps] = useState(true);
  const [region, setRegion] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [prof, needs, areas, team] = await Promise.all([
        supabase.from("profiles").select("id, full_name, role, location, address, available_for_matching, background_check_status").in("role", ["family", "professional"]),
        supabase.from("care_needs_family").select("profile_id, care_location"),
        supabase.from("caregiver_work_areas").select("professional_id, allowed_areas"),
        supabase.from("care_team_members").select("family_id, status").eq("status", "active"),
      ]);
      const err = prof.error ?? needs.error ?? areas.error ?? team.error;
      if (err) { setError(err.message); setLoading(false); return; }
      const care = new Map((needs.data ?? []).map((n: any) => [n.profile_id, n.care_location]));
      const reach = new Map((areas.data ?? []).map((a: any) => [a.professional_id, a.allowed_areas ?? []]));
      const matched = new Set((team.data ?? []).map((t: any) => t.family_id));
      setPeople((prof.data ?? []).map((p: any): Person => {
        if (p.role === "family") {
          const fromCare = toPlace(care.get(p.id));
          const place = fromCare.region ? fromCare : toPlace(p.location, p.address);
          return { id: p.id, name: p.full_name || "Unnamed family", kind: "family", place, locationSource: fromCare.region ? "care" : place.region ? "contact" : "none", flags: { matched: matched.has(p.id) } };
        }
        return { id: p.id, name: p.full_name || "Unnamed caregiver", kind: "caregiver", place: toPlace(p.location, p.address), travel: reach.get(p.id) ?? [],
          flags: { available: !!p.available_for_matching, verified: VERIFIED.includes(String(p.background_check_status ?? "").toLowerCase()) } };
      }));
      setLoading(false);
    })();
  }, []);

  const rows = useMemo(() => regionSummary(people), [people]);
  const shown = people.filter((p) => (Object.keys(on) as LayerKey[]).some((k) => on[k] && LAYERS[k].test(p)));
  const colorOf = (p: Person) => LAYERS[(Object.keys(on) as LayerKey[]).filter((k) => on[k] && LAYERS[k].test(p)).at(-1)!].color;
  const clusters = useMemo(() => {
    const m = new Map<string, { pt: [number, number]; list: Person[] }>();
    shown.forEach((p) => { const pt = pointFor(p); if (!pt) return; const k = pt.join(); m.set(k, { pt, list: [...(m.get(k)?.list ?? []), p] }); });
    return [...m.values()];
  }, [shown]);
  const missing = people.filter((p) => !p.place.region);
  const contactOnly = people.filter((p) => p.locationSource === "contact");
  const drill = region ? people.filter((p) => p.place.region === region) : [];

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader breadcrumbItems={[{ label: "Admin Dashboard", path: "/dashboard/admin" }, { label: "Care Coverage Map", path: "/admin/care-coverage" }]} />
      <div className="container max-w-7xl py-6 space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Care Coverage Map</h1>
          <p className="text-muted-foreground text-sm">Live records, shown at town level only. Street addresses never appear here. Families are placed by where care happens, then by contact area if no care location is saved.</p>
        </div>
        {error && <p className="text-destructive text-sm">Could not load records: {error}</p>}
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <Card className="bg-slate-950 text-slate-100 border-slate-800 overflow-hidden">
            <CardContent className="p-2 sm:p-4">
              <div className="flex flex-wrap gap-2 mb-2">
                {(["markers", "heat", "regions"] as const).map((v) => (
                  <Button key={v} size="sm" variant={view === v ? "default" : "secondary"} onClick={() => setView(v)}>{v === "markers" ? "Clustered markers" : v === "heat" ? "Heatmap" : "Regional summary"}</Button>
                ))}
              </div>
              <svg viewBox="60 600 960 760" className="w-full h-auto" role="img" aria-label="Map of Trinidad and Tobago with care coverage">
                <defs><filter id="blur"><feGaussianBlur stdDeviation="18" /></filter></defs>
                <path d={path(TRINIDAD_OUTLINE)} fill="#1e293b" stroke="#475569" strokeWidth={2} />
                <path d={path(TOBAGO_OUTLINE)} fill="#1e293b" stroke="#475569" strokeWidth={2} />
                {gaps && rows.filter((r) => r.gap > 0).map((r) => { const [x, y] = projectGeo(REGION_COORDS[r.region]); return <circle key={r.region} cx={x} cy={y} r={40 + r.gap * 10} fill="none" stroke="#ef4444" strokeDasharray="8 6" strokeWidth={3} />; })}
                {travel && people.filter((p) => p.kind === "caregiver" && p.flags.available).flatMap((p) => { const from = pointFor(p); return from ? (p.travel ?? []).map((a, i) => { const t = TOWN_COORDS.find(([n]) => n === toPlace(a).town)?.[1]; if (!t) return null; const [x, y] = projectGeo(t); return <line key={p.id + i} x1={from[0]} y1={from[1]} x2={x} y2={y} stroke="#22c55e" strokeOpacity={0.4} strokeWidth={2} />; }) : []; })}
                {view === "heat" && clusters.map((c) => <circle key={c.pt.join()} cx={c.pt[0]} cy={c.pt[1]} r={20 + c.list.length * 8} fill={colorOf(c.list[0])} opacity={0.55} filter="url(#blur)" />)}
                {view === "markers" && clusters.map((c) => (
                  <g key={c.pt.join()}>
                    <circle cx={c.pt[0]} cy={c.pt[1]} r={10 + Math.min(c.list.length, 8) * 3} fill={colorOf(c.list[0])} stroke="#0f172a" strokeWidth={2}><title>{`${c.list[0].place.town ?? c.list[0].place.region}: ${c.list.length}`}</title></circle>
                    <text x={c.pt[0]} y={c.pt[1] + 6} textAnchor="middle" fontSize={16} fontWeight={700} fill="#0f172a">{c.list.length}</text>
                  </g>
                ))}
                {view === "regions" && rows.map((r) => { const [x, y] = projectGeo(REGION_COORDS[r.region]); return (
                  <g key={r.region} className="cursor-pointer" onClick={() => setRegion(r.region)}>
                    <rect x={x - 80} y={y - 34} width={160} height={68} rx={10} fill={region === r.region ? "#0ea5e9" : "#0f172a"} stroke="#38bdf8" opacity={0.92} />
                    <text x={x} y={y - 10} textAnchor="middle" fontSize={15} fill="#e2e8f0">{r.region.replace(" Trinidad", "")}</text>
                    <text x={x} y={y + 16} textAnchor="middle" fontSize={15} fill="#e2e8f0">{`${r.available} avail · ${r.unmatched} open`}</text>
                  </g>); })}
              </svg>
              {loading && <p className="text-sm text-slate-400">Loading records…</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Layers</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {(Object.keys(LAYERS) as LayerKey[]).map((k) => (
                <label key={k} className="flex items-center gap-2"><Checkbox checked={on[k]} onCheckedChange={(v) => setOn({ ...on, [k]: !!v })} />
                  <span className="h-3 w-3 rounded-full" style={{ background: LAYERS[k].color }} />{LAYERS[k].label}
                  <span className="ml-auto text-muted-foreground">{people.filter(LAYERS[k].test).length}</span></label>
              ))}
              <label className="flex items-center gap-2"><Checkbox checked={travel} onCheckedChange={(v) => setTravel(!!v)} />Caregiver travel coverage</label>
              <label className="flex items-center gap-2"><Checkbox checked={gaps} onCheckedChange={(v) => setGaps(!!v)} />Care gaps (red rings)</label>
              <p className="text-xs text-muted-foreground pt-2">Gap = unmatched families minus available caregivers living in, or willing to travel to, the region.</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader><CardTitle className="text-base">By region (tap a row to see people)</CardTitle></CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-muted-foreground">{["Region", "Caregivers", "Verified", "Available", "Travel in", "Families", "Matched", "Unmatched", "Gap"].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
              <tbody>{rows.map((r) => (
                <tr key={r.region} onClick={() => setRegion(r.region === region ? null : r.region)} className={`border-t cursor-pointer hover:bg-muted ${region === r.region ? "bg-muted" : ""}`}>
                  <td className="py-2 pr-3 font-medium">{r.region}</td><td>{r.caregivers}</td><td>{r.verified}</td><td>{r.available}</td><td>{r.travelReach}</td><td>{r.families}</td><td>{r.matched}</td><td>{r.unmatched}</td>
                  <td>{r.gap > 0 ? <Badge variant="destructive">{r.gap}</Badge> : "0"}</td></tr>))}</tbody>
            </table>
            {region && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {drill.length === 0 && <p className="text-sm text-muted-foreground">No one recorded in {region} yet.</p>}
                {drill.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded border p-2 text-sm">
                    <span>{p.name} <span className="text-muted-foreground">· {p.place.town ?? "town not recognised"}</span></span>
                    <Badge variant="outline">{p.kind === "family" ? (p.flags.matched ? "Matched" : "Unmatched") : p.flags.available ? "Available" : "Not available"}</Badge>
                  </div>))}
              </div>)}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Location data quality</CardTitle></CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2 text-sm">
            <div>
              <p className="font-medium mb-1">No recognised location ({missing.length})</p>
              <p className="text-xs text-muted-foreground mb-2">Not shown on the map. Nudge them to add their town.</p>
              <ul className="space-y-1 max-h-64 overflow-auto">{missing.map((p) => <li key={p.id}>{p.name} <span className="text-muted-foreground">· {p.kind}</span></li>)}</ul>
            </div>
            <div>
              <p className="font-medium mb-1">Families placed by contact area, no care location ({contactOnly.length})</p>
              <p className="text-xs text-muted-foreground mb-2">Ask where their loved one receives care.</p>
              <ul className="space-y-1 max-h-64 overflow-auto">{contactOnly.map((p) => <li key={p.id}>{p.name} <span className="text-muted-foreground">· {p.place.town ?? p.place.region}</span></li>)}</ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
