import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

export interface PickerUser {
  id: string;
  full_name: string | null;
  role: string | null;
  phone_number: string | null;
  last_login_at: string | null;
  created_at: string | null;
  progress?: number | null;
}

type SortKey = "active" | "newest" | "most" | "least";
const SORTS: { key: SortKey; label: string }[] = [
  { key: "active", label: "Recently active" },
  { key: "newest", label: "Newest joiners" },
  { key: "most", label: "Most progress" },
  { key: "least", label: "Least progress" },
];
const BANDS = [
  { key: "all", label: "Any progress", min: 0, max: 100 },
  { key: "low", label: "0 to 33%", min: 0, max: 33 },
  { key: "mid", label: "34 to 66%", min: 34, max: 66 },
  { key: "high", label: "67 to 100%", min: 67, max: 100 },
];

const ROLE_ORDER = ["family", "professional", "community", "agency", "admin"];
const ROLE_LABEL: Record<string, string> = {
  family: "Families",
  professional: "Caregivers",
  community: "Community",
  agency: "Agencies",
  admin: "Admins",
};

const ago = (iso: string | null) => {
  if (!iso) return "never signed in";
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  return d <= 0 ? "active today" : d === 1 ? "active yesterday" : `active ${d}d ago`;
};

/** Searchable, role-grouped list so admins pick people by name or phone instead of typing IDs. */
export function JourneyUserPicker({ selectedId, onPick }: { selectedId: string | null; onPick: (u: PickerUser) => void }) {
  const [users, setUsers] = useState<PickerUser[]>([]);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("active");
  const [band, setBand] = useState("all");

  useEffect(() => {
    Promise.all([
      supabase.from("profiles").select("id, full_name, role, phone_number, last_login_at, created_at").limit(1000),
      supabase.from("user_journey_progress").select("user_id, completion_percentage"),
    ]).then(([p, j]) => {
      const prog = new Map<string, number>();
      (j.data || []).forEach((r: any) => prog.set(r.user_id, Math.round(Number(r.completion_percentage) || 0)));
      setUsers(((p.data as PickerUser[]) || []).map((u) => ({ ...u, progress: prog.get(u.id) ?? null })));
    });
  }, []);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digits = q.replace(/\D/g, "");
    const b = BANDS.find((x) => x.key === band)!;
    const t = (v: string | null) => (v ? new Date(v).getTime() : 0);
    const sorted = [...users].sort((a, c) =>
      sort === "newest" ? t(c.created_at) - t(a.created_at)
      : sort === "most" ? (c.progress ?? -1) - (a.progress ?? -1)
      : sort === "least" ? (a.progress ?? 101) - (c.progress ?? 101)
      : t(c.last_login_at) - t(a.last_login_at));
    const filtered = sorted.filter((u) => {
      if (role !== "all" && u.role !== role) return false;
      if (band !== "all" && (u.progress == null || u.progress < b.min || u.progress > b.max)) return false;
      if (!q) return true;
      return (
        (u.full_name || "").toLowerCase().includes(q) ||
        u.id.startsWith(q) ||
        (digits.length >= 3 && (u.phone_number || "").replace(/\D/g, "").includes(digits))
      );
    });
    const map = new Map<string, PickerUser[]>();
    for (const u of filtered) {
      const k = u.role || "other";
      map.set(k, [...(map.get(k) || []), u]);
    }
    return [...map.entries()].sort((a, b) => {
      const ia = ROLE_ORDER.indexOf(a[0]), ib = ROLE_ORDER.indexOf(b[0]);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  }, [users, query, role, sort, band]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    users.forEach((u) => (c[u.role || "other"] = (c[u.role || "other"] || 0) + 1));
    return c;
  }, [users]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-hud-dim" />
        <Input
          aria-label="Search people"
          placeholder="Search by name, WhatsApp number or ID"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full border-hud-line bg-hud-bg pl-9 font-mono text-hud-text"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {["all", ...ROLE_ORDER.filter((r) => counts[r])].map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={`rounded-full border px-3 py-1 font-mono text-xs ${
              role === r ? "border-hud-cyan bg-hud-cyan/15 text-hud-cyan" : "border-hud-line text-hud-dim"
            }`}
          >
            {r === "all" ? `All (${users.length})` : `${ROLE_LABEL[r]} (${counts[r]})`}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <select aria-label="Sort people" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}
          className="rounded-md border border-hud-line bg-hud-bg px-3 py-2 font-mono text-xs text-hud-text">
          {SORTS.map((o) => <option key={o.key} value={o.key}>Sort: {o.label}</option>)}
        </select>
        <select aria-label="Filter by progress" value={band} onChange={(e) => setBand(e.target.value)}
          className="rounded-md border border-hud-line bg-hud-bg px-3 py-2 font-mono text-xs text-hud-text">
          {BANDS.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
      </div>
      <div className="max-h-80 overflow-y-auto rounded-md border border-hud-line">
        {groups.length === 0 && <p className="p-4 font-mono text-sm text-hud-dim">No one matches that search.</p>}
        {groups.map(([r, list]) => (
          <div key={r}>
            <div className="sticky top-0 bg-hud-panel px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-hud-cyan">
              {ROLE_LABEL[r] || r} · {list.length}
            </div>
            {list.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => onPick(u)}
                className={`flex w-full flex-col gap-0.5 border-t border-hud-line px-3 py-2 text-left sm:flex-row sm:items-center sm:justify-between ${
                  selectedId === u.id ? "bg-hud-cyan/10" : "hover:bg-hud-bg"
                }`}
              >
                <span className="text-sm text-hud-text">{u.full_name || "Unnamed account"}</span>
                <span className="font-mono text-xs text-hud-dim">
                  {u.progress != null ? `${u.progress}% · ` : ""}joined {u.created_at ? new Date(u.created_at).toLocaleDateString("en-TT", { day: "numeric", month: "short" }) : "?"} · {u.phone_number || "no WhatsApp"} · {ago(u.last_login_at)}
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
