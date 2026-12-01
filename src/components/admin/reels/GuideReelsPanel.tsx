import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Download, Loader2, Play } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { containsUnsafe } from "@/lib/reel/redact";
import { download } from "@/lib/reel/export";
import {
  GUIDE_REELS, GUIDE_W, GUIDE_H, buildScreeningReel, buildGrowthReel, type GrowthStats, drawGuideFrame, guideDuration, recordGuideReel, type GuideReel,
} from "@/lib/reel/guideReel";

type Candidate = { request_ref: string; area: string; care_type: string; admin_name?: string };
type ScreeningSet = { set_title: string; summary: string };

export function GuideReelsPanel() {
  const [kind, setKind] = useState<string>(GUIDE_REELS[0].id);
  const [caregivers, setCaregivers] = useState<Candidate[]>([]);
  const [ref, setRef] = useState("");
  const [sets, setSets] = useState<ScreeningSet[]>([]);
  const [setChoice, setSetChoice] = useState("all");
  const [caption, setCaption] = useState("");
  const [busy, setBusy] = useState<number | null>(null);
  const previewRef = useRef<HTMLCanvasElement>(null);
  const exportRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    (supabase as any).rpc("list_reel_caregiver_candidates").then(({ data }: any) => setCaregivers(data ?? []));
  }, []);

  const [growth, setGrowth] = useState<GrowthStats | null>(null);
  useEffect(() => {
    if (kind !== "growth" || growth) return;
    (supabase as any).rpc("get_reel_growth_stats").then(({ data, error }: any) => {
      if (error) toast.error("Could not load numbers: " + error.message);
      setGrowth(data ?? null);
    });
  }, [kind, growth]);

  useEffect(() => {
    setSets([]); setSetChoice("all");
    if (kind !== "screening" || !ref) return;
    (supabase as any).rpc("get_reel_screening_sets", { ref }).then(({ data, error }: any) => {
      if (error) toast.error("Could not load screening answers: " + error.message);
      setSets(data ?? []);
    });
  }, [kind, ref]);

  const reel: GuideReel | null = useMemo(() => {
    if (kind === "growth") return growth ? buildGrowthReel(growth) : null;
    if (kind !== "screening") return GUIDE_REELS.find((r) => r.id === kind) ?? null;
    if (!ref || sets.length === 0) return null;
    const picked = setChoice === "all" ? sets : [sets[Number(setChoice)]].filter(Boolean);
    const area = caregivers.find((c) => c.request_ref === ref)?.area ?? "";
    return buildScreeningReel(ref, area, picked);
  }, [kind, ref, sets, setChoice, caregivers, growth]);

  useEffect(() => { setCaption(reel?.caption ?? ""); }, [reel]);

  // Looping preview
  useEffect(() => {
    if (!reel || !previewRef.current) return;
    const ctx = previewRef.current.getContext("2d")!;
    const total = guideDuration(reel); const start = performance.now(); let raf = 0;
    const tick = () => { drawGuideFrame(ctx, ((performance.now() - start) / 1000) % total, reel); raf = requestAnimationFrame(tick); };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [reel]);

  const unsafe = reel ? containsUnsafe(reel.slides.map((s) => `${s.title} ${s.body ?? ""}`).join(" ") + " " + caption) : null;

  const exportVideo = async () => {
    if (!reel || !exportRef.current) return;
    if (unsafe) { toast.error(`Remove the ${unsafe} before downloading.`); return; }
    setBusy(0);
    try {
      const { blob, ext } = await recordGuideReel(exportRef.current, reel, setBusy);
      download(blob, `${reel.id}.${ext}`);
      toast.success("Reel downloaded. Copy the caption below to post it.");
    } catch (e: any) { toast.error("Recording failed: " + (e?.message || "unknown")); }
    finally { setBusy(null); }
  };

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle>Guide reels</CardTitle>
        <CardDescription>Explainer reels to pin on your socials, and one-click reels from a caregiver's screening answers. Caregiver names never appear; only the reel code.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <div className="space-y-1">
            <Label>Reel type</Label>
            <Select value={kind} onValueChange={setKind}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {GUIDE_REELS.map((r) => <SelectItem key={r.id} value={r.id}>{r.label}</SelectItem>)}
                <SelectItem value="growth">Tavara is growing (live numbers)</SelectItem>
                <SelectItem value="screening">Caregiver screening answers</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {kind === "screening" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Caregiver</Label>
                <Select value={ref} onValueChange={setRef}>
                  <SelectTrigger><SelectValue placeholder="Choose a caregiver" /></SelectTrigger>
                  <SelectContent>
                    {caregivers.map((c) => <SelectItem key={c.request_ref} value={c.request_ref}>{c.admin_name ? `${c.admin_name} · ` : ""}{c.request_ref}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Question set</Label>
                <Select value={setChoice} onValueChange={setSetChoice} disabled={sets.length === 0}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All completed sets ({sets.length})</SelectItem>
                    {sets.map((s, i) => <SelectItem key={i} value={String(i)}>{s.set_title}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              {ref && sets.length === 0 && <p className="text-sm text-muted-foreground sm:col-span-2">This caregiver has no completed screening set with an AI summary yet.</p>}
            </div>
          )}

          <div className="space-y-1">
            <Label htmlFor="guide-caption">Caption</Label>
            <Textarea id="guide-caption" rows={10} value={caption} onChange={(e) => setCaption(e.target.value)} />
            {unsafe && <p className="text-sm text-destructive">Contains a {unsafe}. Edit it out before posting.</p>}
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Button onClick={exportVideo} disabled={!reel || busy !== null}>
              {busy !== null ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Download className="h-4 w-4 mr-2" />}
              {busy !== null ? `Recording ${Math.round(busy * 100)}%` : "Download video"}
            </Button>
            <Button variant="outline" disabled={!caption} onClick={() => { navigator.clipboard.writeText(caption); toast.success("Caption copied"); }}>
              <Copy className="h-4 w-4 mr-2" /> Copy caption
            </Button>
          </div>
          {reel && <p className="text-xs text-muted-foreground flex items-center gap-1"><Play className="h-3 w-3" /> {reel.slides.length} slides, about {Math.round(guideDuration(reel))} seconds. Keep this tab in front while recording.</p>}
        </div>
        <div>
          {reel ? (
            <canvas ref={previewRef} width={GUIDE_W} height={GUIDE_H} className="w-full max-w-[300px] rounded-lg border mx-auto" />
          ) : (
            <div className="aspect-[9/16] rounded-lg border grid place-items-center text-sm text-muted-foreground p-4 text-center">Choose a caregiver and question set to preview.</div>
          )}
          <canvas ref={exportRef} width={GUIDE_W} height={GUIDE_H} className="hidden" />
        </div>
      </CardContent>
    </Card>
  );
}
