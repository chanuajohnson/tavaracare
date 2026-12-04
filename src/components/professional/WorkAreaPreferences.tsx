import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { workAreaOptions } from "@/lib/matching/workAreas";
import { toast } from "sonner";

export function WorkAreaPreferences() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [allowed, setAllowed] = useState<string[]>([]);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState("allowed");
  const query = useQuery({ queryKey: ["work-areas", user?.id], enabled: !!user,
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase.from("caregiver_work_areas").select("*").eq("professional_id", user.id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  useEffect(() => { if (query.data) { setAllowed(query.data.allowed_areas ?? []); setExcluded(query.data.excluded_areas); } }, [query.data]);
  useEffect(() => {
    if (query.isLoading || !user || window.location.hash !== "#work-areas") return;
    const frame = window.requestAnimationFrame(() => document.getElementById("work-areas")?.scrollIntoView({ behavior: "smooth" }));
    return () => window.cancelAnimationFrame(frame);
  }, [query.isLoading, user?.id]);
  const save = useMutation({
    mutationFn: async () => {
      if (!user || !allowed.length) throw new Error("Select at least one town you are willing to work in.");
      const { error } = await supabase.from("caregiver_work_areas").upsert({ professional_id: user.id, allowed_areas: allowed, excluded_areas: excluded });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Work areas saved. New matches will use only your selected towns.");
      qc.invalidateQueries({ queryKey: ["work-areas"] });
      qc.invalidateQueries({ queryKey: ["best-match-preview"] });
      qc.invalidateQueries({ queryKey: ["match-outlook"] });
      window.dispatchEvent(new Event("tavara:work-areas-updated"));
    },
    onError: (error: Error) => toast.error(error.message),
  });
  if (!user) return null;
  const selected = mode === "allowed" ? allowed : excluded;
  const options = workAreaOptions.filter(area => `${area.town} ${area.administrative_region}`.toLowerCase().includes(search.toLowerCase()));
  return <section id="work-areas" aria-label="Your work areas" className="my-6 border-y py-5 space-y-4">
    <h2 className="text-lg font-semibold">Where you are willing to work</h2>
    <p className="text-sm text-muted-foreground">Choose exact towns, not just where you live. After saving, new matches must be in a selected town. Excluded towns never qualify. Existing care teams are unchanged.</p>
    {query.isError ? <><p role="alert">Could not load your saved areas.</p><Button variant="outline" onClick={() => query.refetch()}>Try again</Button></> : query.isLoading ? <p>Loading your areas...</p> : <>
      {query.data?.allowed_areas == null && <p className="text-sm text-muted-foreground">Your exact willing-to-work towns have not been confirmed yet.{excluded.length > 0 ? ` ${excluded.length} excluded town(s) are already saved.` : ""}</p>}
      <Tabs value={mode} onValueChange={setMode}><TabsList className="w-full h-auto flex-wrap"><TabsTrigger value="allowed">Willing to work ({allowed.length})</TabsTrigger><TabsTrigger value="excluded">Not willing ({excluded.length})</TabsTrigger></TabsList></Tabs>
      <Input aria-label="Search work areas" placeholder="Search towns or regions" value={search} onChange={e => setSearch(e.target.value)} />
      <div className="max-h-64 overflow-y-auto grid gap-2 sm:grid-cols-2 border rounded-md p-3">
        {options.map(area => <label key={area.value} className="flex items-start gap-2 text-sm p-1"><Checkbox className="mt-1" checked={selected.includes(area.value)} onCheckedChange={checked => {
          const setter = mode === "allowed" ? setAllowed : setExcluded;
          setter(prev => checked === true ? [...new Set([...prev, area.value])] : prev.filter(v => v !== area.value));
          if (checked === true) (mode === "allowed" ? setExcluded : setAllowed)(prev => prev.filter(v => v !== area.value));
        }} /><span>{area.town}<span className="block text-xs text-muted-foreground">{area.administrative_region}</span></span></label>)}
        {!options.length && <p className="text-sm">No towns found.</p>}
      </div>
      <Button disabled={save.isPending || !allowed.length} onClick={() => save.mutate()}>{save.isPending ? "Saving areas" : "Save work areas"}</Button>
    </>}
  </section>;
}