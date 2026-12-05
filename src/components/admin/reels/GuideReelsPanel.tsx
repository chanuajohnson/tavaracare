import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Download, Loader2, Play, Pause, Square, RotateCcw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { GUIDE_SOUNDS, playGuideSound, type GuideSound } from "@/lib/reel/guideSound";
import { milestoneLabel } from "@/lib/matching/milestones";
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
  GUIDE_REELS, guideSize, slideStarts, slideSeconds, RecordingCancelled, type GuideAspect, type GuideSlide, buildScreeningReel, buildGrowthReel, buildMatchStoryReel, type MatchStoryNeed, type MatchStoryCaregiver, type GrowthStats, drawGuideFrame, guideDuration, recordGuideReel, type GuideReel,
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

  // Match alert reels: recorded milestones, reel codes only; details come from consent-gated safe RPCs.
  type Story = { id: string; milestone: string; created_at: string; family_ref: string | null; caregiver_ref: string | null };
  const [stories, setStories] = useState<Story[]>([]);
  const [storyId, setStoryId] = useState("");
  const [storyData, setStoryData] = useState<{ need: MatchStoryNeed; cg: MatchStoryCaregiver } | null>(null);
  useEffect(() => {
    if (kind !== "match" || stories.length) return;
    (supabase as any).rpc("list_reel_match_stories").then(({ data, error }: any) => {
      if (error) toast.error("Could not load match milestones: " + error.message);
      setStories(data ?? []);
      if (data?.[0]) setStoryId(data[0].id);
    });
  }, [kind, stories.length]);
  const story = stories.find((x) => x.id === storyId);
  useEffect(() => {
    setStoryData(null);
    if (kind !== "match" || !story) return;
    Promise.all([
      story.family_ref ? (supabase as any).rpc("get_reel_safe_need", { ref: story.family_ref }) : Promise.resolve({ data: null }),
      story.caregiver_ref ? (supabase as any).rpc("get_reel_safe_caregiver", { ref: story.caregiver_ref }) : Promise.resolve({ data: null }),
    ]).then(([n, c]: any[]) => setStoryData({ need: n.data ?? null, cg: c.data ?? null }));
  }, [kind, story?.id]);

  const baseReel: GuideReel | null = useMemo(() => {
    if (kind === "match") return story && storyData ? buildMatchStoryReel(story.milestone, storyData.need, storyData.cg) : null;
    if (kind === "growth") return growth ? buildGrowthReel(growth) : null;
    if (kind !== "screening") return GUIDE_REELS.find((r) => r.id === kind) ?? null;
    if (!ref || sets.length === 0) return null;
    const picked = setChoice === "all" ? sets : [sets[Number(setChoice)]].filter(Boolean);
    const area = caregivers.find((c) => c.request_ref === ref)?.area ?? "";
    return buildScreeningReel(ref, area, picked);
  }, [kind, ref, sets, setChoice, caregivers, growth, story, storyData]);

  const [slides, setSlides] = useState<GuideSlide[]>([]);
  // Saved edits (text, seconds, caption) per guide reel, kept on this device so they survive reloads.
  const editKey = baseReel ? `tavara_guide_edits_${baseReel.id}` : null;
  const loadedKey = useRef<string | null>(null);
  useEffect(() => {
    loadedKey.current = null;
    let saved: { caption?: string; slides?: GuideSlide[] } | null = null;
    try { saved = editKey ? JSON.parse(localStorage.getItem(editKey) || "null") : null; } catch { saved = null; }
    const base = baseReel?.slides ?? [];
    setCaption(saved?.caption ?? baseReel?.caption ?? "");
    setSlides(saved?.slides && saved.slides.length === base.length ? saved.slides : base.map((x) => ({ ...x })));
    setT(0);
    loadedKey.current = editKey;
  }, [baseReel, editKey]);
  useEffect(() => {
    if (!editKey || loadedKey.current !== editKey || kind === "screening" || kind === "growth" || kind === "match") return;
    try { localStorage.setItem(editKey, JSON.stringify({ caption, slides })); } catch { /* storage full */ }
  }, [caption, slides, editKey, kind]);
  const resetEdits = () => {
    if (editKey) localStorage.removeItem(editKey);
    setCaption(baseReel?.caption ?? ""); setSlides(baseReel?.slides.map((x) => ({ ...x })) ?? []);
  };
  const reel: GuideReel | null = useMemo(() => (baseReel ? { ...baseReel, slides: slides.length === baseReel.slides.length ? slides : baseReel.slides } : null), [baseReel, slides]);
  const [aspect, setAspect] = useState<GuideAspect>("vertical");
  const size = guideSize(aspect);
  const [sound, setSound] = useState<GuideSound>("soft_chimes");
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const tRef = useRef(0); tRef.current = t;
  const audioRef = useRef<AudioContext | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const total = reel ? guideDuration(reel) : 0;
  const ac = () => (audioRef.current ??= new AudioContext());

  // Draw the current frame whenever time, slides or size change.
  useEffect(() => {
    if (!reel || !previewRef.current) return;
    drawGuideFrame(previewRef.current.getContext("2d")!, Math.min(t, Math.max(0, total - 0.01)), reel);
  }, [reel, t, total, aspect]);

  // Playback clock + sound while playing.
  useEffect(() => {
    if (!playing || !reel) return;
    const a = ac(); a.resume();
    const from = tRef.current >= total ? 0 : tRef.current;
    const stop = playGuideSound(a, a.destination, sound, from, total, slideStarts(reel));
    const start = performance.now() - from * 1000; let raf = 0;
    const tick = () => {
      const now = (performance.now() - start) / 1000;
      if (now >= total) { setT(total); setPlaying(false); return; }
      setT(now); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); stop(); };
  }, [playing, reel, sound, total]);

  const [allSeconds, setAllSeconds] = useState("");
  const setSlideSeconds = (i: number, v: string) => {
    const n = Number(v);
    setSlides((prev) => prev.map((x, j) => (j === i ? { ...x, seconds: v === "" || !(n > 0) ? undefined : Math.min(30, n) } : x)));
  };
  const editSlide = (i: number, key: keyof GuideSlide, v: string) =>
    setSlides((prev) => prev.map((x, j) => (j === i ? { ...x, [key]: v } : x)));

  const unsafe = reel ? containsUnsafe(reel.slides.map((s) => `${s.kicker ?? ""} ${s.title} ${s.body ?? ""}`).join(" ") + " " + caption) : null;

  const exportVideo = async () => {
    if (!reel || !exportRef.current) return;
    if (unsafe) { toast.error(`Remove the ${unsafe} before downloading.`); return; }
    setPlaying(false);
    const ctrl = new AbortController(); abortRef.current = ctrl;
    let stopSound = () => {};
    let audioTrack: MediaStreamTrack | null = null;
    if (sound !== "none") {
      const a = ac(); await a.resume();
      const dest = a.createMediaStreamDestination();
      stopSound = playGuideSound(a, dest, sound, 0, total, slideStarts(reel));
      audioTrack = dest.stream.getAudioTracks()[0] ?? null;
    }
    setBusy(0);
    try {
      const { blob, ext } = await recordGuideReel(exportRef.current, reel, setBusy, { signal: ctrl.signal, audio: audioTrack });
      download(blob, `${reel.id}-${aspect}.${ext}`);
      toast.success("Reel downloaded. Copy the caption below to post it.");
    } catch (e: any) {
      if (e instanceof RecordingCancelled) toast("Download stopped. Nothing was saved.");
      else toast.error("Recording failed: " + (e?.message || "unknown"));
    } finally { stopSound(); setBusy(null); abortRef.current = null; }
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
                <SelectItem value="match">Match alert (from recorded milestones)</SelectItem>
                <SelectItem value="growth">Tavara is growing (live numbers)</SelectItem>
                <SelectItem value="screening">Caregiver screening answers</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {kind === "match" && (
            <div className="space-y-1">
              <Label>Match milestone</Label>
              <Select value={storyId} onValueChange={setStoryId}>
                <SelectTrigger><SelectValue placeholder="Choose a milestone" /></SelectTrigger>
                <SelectContent>
                  {stories.map((x) => <SelectItem key={x.id} value={x.id}>{milestoneLabel(x.milestone)} · {new Date(x.created_at).toLocaleDateString()} · {x.family_ref ?? "family"} / {x.caregiver_ref ?? "caregiver"}</SelectItem>)}
                </SelectContent>
              </Select>
              {stories.length === 0 && <p className="text-sm text-muted-foreground">No milestones recorded yet. They appear when families or caregivers record what happened on a match card.</p>}
              {storyData && (!storyData.need || !storyData.cg) && <p className="text-sm text-muted-foreground">{!storyData.need ? "The family" : "The caregiver"} has not opted in to anonymous reels or is not listed right now, so their side shows general wording only.</p>}
            </div>
          )}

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

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label>Shape</Label>
              <Select value={aspect} onValueChange={(v) => setAspect(v as GuideAspect)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="vertical">Vertical 9:16 (Reels, Stories, TikTok)</SelectItem>
                  <SelectItem value="square">Square 1:1 (Feed posts)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label>Background sound</Label>
              <Select value={sound} onValueChange={(v) => setSound(v as GuideSound)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {GUIDE_SOUNDS.map((g) => <SelectItem key={g.id} value={g.id}>{g.label}</SelectItem>)}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{GUIDE_SOUNDS.find((g) => g.id === sound)?.hint}</p>
            </div>
          </div>

          {reel && slides.length > 0 && (
            <details className="rounded-md border p-3">
              <summary className="cursor-pointer text-sm font-medium">Edit slide text ({slides.length} slides)</summary>
              <div className="mt-3 space-y-3">
                <div className="flex flex-wrap items-center gap-2 rounded-md bg-muted/50 p-2">
                  <Label htmlFor="all-slide-sec" className="text-sm">Seconds for every slide</Label>
                  <Input id="all-slide-sec" type="number" min={1} max={30} step={0.5} className="w-24 h-8" placeholder="Auto" value={allSeconds} onChange={(e) => setAllSeconds(e.target.value)} />
                  <Button size="sm" variant="outline" onClick={() => { const v = Number(allSeconds); setSlides((prev) => prev.map((x) => ({ ...x, seconds: v > 0 ? v : undefined }))); }}>Apply to all</Button>
                  <Button size="sm" variant="ghost" onClick={resetEdits}>Reset to default text</Button>
                  <span className="text-xs text-muted-foreground w-full">Auto gives 3 to 7 seconds depending on how much text a slide has.</span>
                </div>
                {slides.map((sl, i) => (
                  <div key={i} className="rounded-md border p-2 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-muted-foreground">Slide {i + 1}</p>
                      <Button size="sm" variant="ghost" onClick={() => { if (reel) setT(slideStarts(reel)[i] + 0.5); setPlaying(false); }}>Show in preview</Button>
                    </div>
                    <Input aria-label={`Slide ${i + 1} small label`} value={sl.kicker ?? ""} placeholder="Small label (optional)" onChange={(e) => editSlide(i, "kicker", e.target.value)} />
                    <Input aria-label={`Slide ${i + 1} title`} value={sl.title} placeholder="Title" onChange={(e) => editSlide(i, "title", e.target.value)} />
                    <div className="flex items-center gap-2">
                      <Label htmlFor={`slide-sec-${i}`} className="text-xs text-muted-foreground">Seconds on screen</Label>
                      <Input id={`slide-sec-${i}`} type="number" min={1} max={30} step={0.5} className="w-24 h-8" value={sl.seconds ?? ""} placeholder={slideSeconds({ ...sl, seconds: undefined }).toFixed(1)} onChange={(e) => setSlideSeconds(i, e.target.value)} />
                      <span className="text-xs text-muted-foreground">Leave empty for auto</span>
                    </div>
                    <Textarea aria-label={`Slide ${i + 1} text`} rows={2} value={sl.body ?? ""} placeholder="Text (optional)" onChange={(e) => editSlide(i, "body", e.target.value)} />
                  </div>
                ))}
                <Button size="sm" variant="outline" onClick={() => setSlides(baseReel?.slides.map((x) => ({ ...x })) ?? [])}>
                  <RotateCcw className="h-4 w-4 mr-2" /> Reset slide text
                </Button>
              </div>
            </details>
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
            {busy !== null && (
              <Button variant="destructive" onClick={() => abortRef.current?.abort()}>
                <Square className="h-4 w-4 mr-2" /> Stop download
              </Button>
            )}
            <Button variant="outline" disabled={!caption} onClick={() => { navigator.clipboard.writeText(caption); toast.success("Caption copied"); }}>
              <Copy className="h-4 w-4 mr-2" /> Copy caption
            </Button>
          </div>
          {reel && <p className="text-xs text-muted-foreground flex items-center gap-1"><Play className="h-3 w-3" /> {reel.slides.length} slides, about {Math.round(guideDuration(reel))} seconds. Keep this tab in front while recording.</p>}
        </div>
        <div>
          {reel ? (
            <div className="space-y-2">
              <canvas ref={previewRef} width={size.w} height={size.h} className="w-full max-w-[300px] rounded-lg border mx-auto block" />
              <div className="flex items-center gap-2 max-w-[300px] mx-auto">
                <Button size="icon" variant="outline" aria-label={playing ? "Pause" : "Play"} onClick={() => { if (!playing && t >= total) setT(0); setPlaying(!playing); }} disabled={busy !== null}>
                  {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
                <input type="range" aria-label="Preview position" className="flex-1" min={0} max={total} step={0.05} value={Math.min(t, total)}
                  onChange={(e) => { setPlaying(false); setT(Number(e.target.value)); }} disabled={busy !== null} />
                <span className="text-xs tabular-nums w-16 text-right">{t.toFixed(1)}/{total.toFixed(0)}s</span>
              </div>
            </div>
          ) : (
            <div className={`${aspect === "square" ? "aspect-square" : "aspect-[9/16]"} rounded-lg border grid place-items-center text-sm text-muted-foreground p-4 text-center`}>Choose a caregiver and question set to preview.</div>
          )}
          <canvas ref={exportRef} width={size.w} height={size.h} className="hidden" />
        </div>
      </CardContent>
    </Card>
  );
}
