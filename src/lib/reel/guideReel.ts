import { containsUnsafe, summarizeSchedule } from "./redact";
import { OPEN_PROFILE_GUIDE as OP } from "@/lib/professional/openProfile";
// Guide reels: simple timed slides (title + body) for pinned explainer reels and
// screening highlight reels. Pure drawing, no personal data enters here except
// text the admin has reviewed (screening summaries arrive name-free from RPC).
export type GuideSlide = { kicker?: string; title: string; body?: string; /** Admin override; otherwise reading time. */ seconds?: number };
export type GuideReel = { id: string; label: string; slides: GuideSlide[]; caption: string };

export const GUIDE_W = 1080;
export const GUIDE_H = 1920;
export const SLIDE_SECONDS = 2.6;
/** Reading time per slide: about 3 words a second plus a pause, so longer slides stay on screen longer. */
export function slideSeconds(sl: GuideSlide): number {
  const words = `${sl.kicker ?? ""} ${sl.title ?? ""} ${sl.body ?? ""}`.trim().split(/\s+/).filter(Boolean).length;
  if (sl.seconds && sl.seconds > 0) return sl.seconds;
  return Math.min(7, Math.max(3, 1.5 + words / 4));
}
/** Start time of each slide, plus the total at the end. */
export function slideStarts(r: GuideReel): number[] {
  const out = [0];
  for (const sl of r.slides) out.push(out[out.length - 1] + slideSeconds(sl));
  return out;
}
export const guideDuration = (r: GuideReel) => slideStarts(r)[r.slides.length] ?? 0;
/** Splits slide body text into short bullet points, one per sentence. */
export function bodyBullets(body?: string): string[] {
  if (!body) return [];
  return body.split(/(?<=[.!?])\s+/).map((x) => x.trim().replace(/\.$/, "")).filter(Boolean);
}

const CHANNEL = "https://whatsapp.com/channel/0029VbALSFFKgsO0yyEfAA1H";

export const FAMILY_GUIDE: GuideReel = {
  id: "family_guide",
  label: "How Tavara works for families",
  slides: [
    { kicker: "For families", title: "Arranging care at home, step by step", body: "Here is how it works on Tavara." },
    { kicker: "Step 1 · Free", title: "Sign up as a family", body: "Search tavara.care/register" },
    { kicker: "Step 2 · Free", title: "Tell us about your loved one", body: "Care needed, days, hours and area. Then check your readiness." },
    { kicker: "Step 3 · Free", title: "Browse available caregivers", body: `Anonymous profiles: experience, area and screening answers. No names or contact details yet. ${OP.forFamilies}` },
    { kicker: "Payment milestone", title: "Before step 4, choose your support layer", body: "Pay by bank transfer. Once confirmed, caregiver contact details open." },
    { kicker: "Our support framework", title: "Three layers. You choose.", body: "Do it yourself with our guide. Use the full app tools. Or let Tavara coordinate for you." },
    { kicker: "Step 4", title: "Talk to caregivers yourself", body: "Now you see their contact details. Ask questions and read their screening answers." },
    { kicker: "You are responsible", title: "You vet your caregiver", body: "Check their ID, certificates, police certificate and references. Visit in person before care starts. Tavara does this only if you choose Tavara coordinates." },
    { kicker: "Step 5", title: "Agree the plan together", body: "Days, hours, care rate and duties, written down." },
    { kicker: "Step 6", title: "Onboard your caregiver", body: "Use the onboarding checklist and start with a trial shift. Admin help per stage is optional." },
    { kicker: "Step 7", title: "Care begins at home", body: "Shifts, medication and daily notes in one place. Monthly billing starts when a caregiver is active on your team." },
    { kicker: "Then life happens", title: "Your caregiver needs a day off", body: "This is when a fill-in caregiver matters." },
    { kicker: "Our advice", title: "Don't wait to build your care village", body: "Add a second caregiver to your care team early." },
    { kicker: "Start today", title: "tavara.care/register", body: "Follow Tavara.Care on WhatsApp for new caregivers." },
  ],
  caption: `How arranging care at home works on Tavara, step by step 💙 No surprises on cost.

Free to start:
1. Sign up as a family
2. Tell us about your loved one and check your readiness
3. Browse available caregivers: anonymous profiles with experience, area and screening answers. No names or contact details yet. ${OP.forFamilies}

Payment milestone before step 4: choose your support layer and pay by bank transfer. Once we confirm it, caregiver contact details open.

Our support framework, three layers:
• Do it yourself, with our step-by-step guide
• App tools: care plans, shifts, medication and daily notes
• Tavara coordinates for you
Optional extras: admin help for any one onboarding stage.

4. Talk to caregivers yourself and read their screening answers

You are responsible for vetting: check ID, professional certificates, police certificate and references, review their screening answers, and do an in-person visit before care starts. Tavara takes this on only if you choose the Tavara coordinates layer.
5. Agree days, hours, care rate and duties
6. Onboard with the checklist and a trial shift
7. Care begins at home. Monthly billing for your layer starts when a caregiver is active on your care team.

Then your caregiver needs a day off. Don't wait to build your care village: add a fill-in caregiver to your care team early.

Search tavara.care/register to begin.
Follow Tavara.Care on WhatsApp: ${CHANNEL}`,
};

export const CAREGIVER_GUIDE: GuideReel = {
  id: "caregiver_guide",
  label: "How Tavara works for caregivers",
  slides: [
    { kicker: "For caregivers", title: "Working with families on Tavara", body: "Here is how it works, step by step." },
    { kicker: "Step 1 · Free", title: "Create your account", body: "Search tavara.care/caregiver" },
    { kicker: "Step 2 · Free", title: "Complete your registration", body: "Experience, care types and specialties." },
    { kicker: "Step 3 · Free", title: "Answer the screening questions", body: "Families read your answers." },
    { kicker: "Step 4 · Free", title: "Set your availability", body: "Days, hours and the areas you cover." },
    { kicker: "Step 5 · Free", title: "Upload your documents", body: "ID, certificates and police certificate." },
    { kicker: "Document verification", title: "Submit accurate, verifiable documents", body: "Families review your credentials, screening answers and references as part of their vetting before they contact you." },
    { kicker: "Step 6 · Free", title: "Add 2 references", body: "Past employers or colleagues." },
    { kicker: "How families see you", title: "Two ways families reach you", body: `Families always see your experience, area and screening answers. ${OP.withoutIt} ${OP.withIt}` },
    { kicker: "Optional · Monthly fee", title: "Want families to reach you sooner?", body: `${OP.withIt} ${OP.releases}` },
    { kicker: "Open profile", title: "Pros and cons", body: `${OP.pro} ${OP.con}` },
    { kicker: "Step 7", title: "Onboard with your family", body: "Agree the plan and start with a trial shift." },
    { kicker: "Then life happens", title: "You need a day off", body: "Someone you trust should be ready to fill in." },
    { kicker: "Our advice", title: "Build your care team early", body: "Invite caregivers you trust to join Tavara." },
    { kicker: "Join today", title: "tavara.care/caregiver", body: "Follow Tavara.Care on WhatsApp for new families." },
  ],
  caption: `Caregivers: here is how working with families on Tavara works 💪 Joining is free.

Free:
1. Create your account
2. Complete your registration
3. Answer the screening questions. Families read your answers
4. Set your availability
5. Upload your ID, certificates and police certificate. All documents must be accurate and verifiable: families review them as part of their vetting
6. Add 2 references

How families see you: they always see your experience, area and screening answers. ${OP.withoutIt} ${OP.withIt}

Optional, monthly fee: Open profile. ${OP.releases}
✔ Families reach you sooner, helpful when you have open days to fill
✖ It is a monthly cost, more calls don't guarantee work, and more people see your number

7. Onboard with your family and start with a trial shift

Then you need a day off. Build your care team early, so someone you trust can fill in. Invite caregivers you know to join.

Search tavara.care/caregiver to begin.
Follow Tavara.Care on WhatsApp: ${CHANNEL}`,
};

export const WHAT_IS_TAVARA: GuideReel = {
  id: "what_is_tavara",
  label: "What is tavara.care",
  slides: [
    { kicker: "What is", title: "tavara.care?", body: "A care coordination platform for Trinidad and Tobago." },
    { kicker: "For families", title: "Find caregivers who are available now", body: "Review profiles and screening answers." },
    { kicker: "For caregivers", title: "Be seen by families who need you", body: "One profile, many families." },
    { kicker: "Day to day", title: "Run care in one place", body: "Care plans, shifts, medication and daily notes." },
    { kicker: "Your choice", title: "Do it yourself, or let us coordinate", body: "Support at the level your family needs." },
    { kicker: "Start today", title: "tavara.care", body: "Follow Tavara.Care on WhatsApp." },
  ],
  caption: `What is tavara.care? 💙

A care coordination platform for families and caregivers in Trinidad and Tobago.

Families find caregivers who are available now and read their screening answers.
Caregivers are seen by families who need them.
Care plans, shifts, medication and daily notes live in one place.
Do it yourself, or let Tavara coordinate with you.

Search tavara.care
Follow Tavara.Care on WhatsApp: ${CHANNEL}`,
};

export const AGENCY_GUIDE: GuideReel = {
  id: "agency_guide",
  label: "Tavara for care agencies",
  slides: [
    { kicker: "For care agencies", title: "Run your care operations on Tavara", body: "Dispatch, shifts, medication and payments in one place." },
    { kicker: "Care plans", title: "One care plan per family", body: "Care needs, schedule, duties and goals for each household. Every caregiver works from the same plan." },
    { kicker: "Dispatch", title: "Assign the right caregiver", body: "See who is available by area and schedule. Assign caregivers to a family's care team in a few taps." },
    { kicker: "Shifts", title: "Every shift on one calendar", body: "Plan day, evening and live-in shifts. Caregivers request cover and fill-ins claim open shifts." },
    { kicker: "Medication", title: "Medication tracked dose by dose", body: "Medication lists per family. Caregivers record each dose with the time and who gave it." },
    { kicker: "Daily care logs", title: "Families see each shift", body: "Caregivers complete a shift checklist and notes. Families read them and leave feedback." },
    { kicker: "Payment records", title: "Clear records and payment slips", body: "Work logs, hours and expenses roll up into payment records per caregiver. Monthly summaries are ready for your accounts." },
    { kicker: "Your team", title: "Screening and documents in one place", body: "Screening answers, references, ID and certificates stored securely for each caregiver." },
    { kicker: "Try it", title: "Test Tavara with one family", body: "Set up one care plan and see how it runs." },
    { kicker: "Start today", title: "tavara.care/auth", body: "Sign up and choose Care Agency." },
  ],
  caption: `Care agencies: run your day to day care operations on Tavara 🤝

• Care plans for each family: needs, schedule and duties
• Dispatch: assign available caregivers by area and schedule
• Shifts on one calendar, with cover requests and fill-ins
• Medication tracked dose by dose
• Daily care logs families can read
• Payment records and slips from work logs, hours and expenses
• Caregiver screening, references and documents stored securely

Test it with one family first.
Sign up at tavara.care/auth and choose Care Agency.
Follow Tavara.Care on WhatsApp: ${CHANNEL}`,
};


export const OPEN_PROFILE_EXPLAINED: GuideReel = {
  id: "open_profile_explained",
  label: "Open profile explained (caregivers)",
  slides: [
    { kicker: "For caregivers", title: "What is Open profile?", body: "An optional monthly plan. Here is what it does, and what it does not." },
    { kicker: "First, what Tavara is", title: "A matching and coordination platform", body: "We connect families in need with caregivers available now. We are not an agency." },
    { kicker: "Who chooses", title: "Families arrange care directly", body: "The family decides who comes into their home. The arrangement is between you and them." },
    { kicker: "Free", title: "Your profile is free to build", body: "Registration, screening, documents and references cost nothing." },
    { kicker: "Without Open profile", title: "You stay anonymous", body: OP.withoutIt },
    { kicker: "With Open profile", title: "Families can reach you", body: `${OP.withIt} ${OP.releases}` },
    { kicker: "Why it matters", title: "Families vet before they invite you in", body: "They read your answers, check references and documents, then visit before care starts." },
    { kicker: "Be clear", title: "No guaranteed work", body: "Paying does not give you a job. It makes you visible to motivated families seeking care now." },
    { kicker: "Where the fee goes", title: "Keeping the platform running", body: "Hosting, matching, secure documents and support all cost money each month." },
    { kicker: "Before you decide", title: "Check your dashboard", body: "See how many families in your area need care, and your best anonymous match." },
    { kicker: "Start today", title: "tavara.care/caregiver", body: "Follow Tavara.Care on WhatsApp." },
  ],
  caption: `Caregivers: what is Open profile? 💙

Tavara is a matching and coordination platform. We connect families in need with caregivers available now. Families arrange care with you directly. We are not an agency.

Building your profile is free: registration, screening, documents and references.

${OP.withoutIt}
Optional monthly Open profile: ${OP.withIt} ${OP.releases}

Families vet you before inviting you into their home: they read your screening answers, check references and documents, and visit before care starts.

No guaranteed work. Paying makes you visible to motivated families seeking care now. The fee keeps the platform running: hosting, matching, secure documents and support.

Before you decide, check your dashboard for families in your area and your best anonymous match.

tavara.care/caregiver
Follow Tavara.Care on WhatsApp: ${CHANNEL}`,
};

export const FAMILY_ACCESS_EXPLAINED: GuideReel = {
  id: "family_access_explained",
  label: "What families subscribe to",
  slides: [
    { kicker: "For families", title: "What your plan opens", body: "Here is what you are paying for, and what you are not." },
    { kicker: "First, what Tavara is", title: "A matching and coordination platform", body: "We connect you with caregivers available now. You arrange care directly." },
    { kicker: "Free", title: "Set up and browse first", body: "Sign up, describe your loved one's needs and see anonymous caregiver profiles." },
    { kicker: "See before you pay", title: "Your best match, anonymously", body: "Your dashboard shows matching caregivers and your top match, without names." },
    { kicker: "After payment", title: "Contact details open", body: "Talk to caregivers, read screening answers and review their documents." },
    { kicker: "You vet", title: "Do your due diligence", body: "Check ID, references and certificates. Visit in person before care starts." },
    { kicker: "Be clear", title: "No guaranteed placement", body: "Your plan gives access and tools. You and the caregiver decide together." },
    { kicker: "Where the fee goes", title: "Keeping the platform running", body: "Hosting, matching, secure documents and support all cost money each month." },
    { kicker: "Start today", title: "tavara.care/register", body: "Follow Tavara.Care on WhatsApp." },
  ],
  caption: `Families: what does your Tavara plan open? 💙

Tavara is a matching and coordination platform. You arrange care with caregivers directly.

Free: sign up, describe your loved one's needs and browse anonymous caregiver profiles. Your dashboard shows matching caregivers and your top match, without names.

After payment: contact details open, so you can talk to caregivers, read screening answers and review documents. You vet: check ID, references and certificates, and visit before care starts.

No guaranteed placement. The fee keeps the platform running: hosting, matching, secure documents and support. Tavara coordinates for you only on that layer.

tavara.care/register
Follow Tavara.Care on WhatsApp: ${CHANNEL}`,
};

export const CAREGIVER_LISTED: GuideReel = {
  id: "caregiver_listed",
  label: "I'm a caregiver listed on Tavara (for caregivers to share)",
  slides: [
    { kicker: "Hi, I'm a caregiver", title: "I'm listed on tavara.care", body: "Families in Trinidad & Tobago can find me there." },
    { kicker: "What families see", title: "My experience and screening answers", body: "Plus my area, availability and the care I give." },
    { kicker: "Care with heart", title: "Ready to support your loved one", body: "Personal care, companionship and daily support." },
    { kicker: "Are you a family?", title: "Find a caregiver", body: "Search tavara.care/register" },
    { kicker: "Are you a caregiver or care professional?", title: "Join free", body: "Search tavara.care/caregiver" },
    { kicker: "Everyone", title: "Follow Tavara.Care on WhatsApp", body: "New families and caregivers every week." },
  ],
  caption: `I'm a caregiver and I'm listed on tavara.care 💙

Families can see my experience, availability and screening answers, and reach out to arrange care.

Families: search tavara.care/register
Caregivers and care professionals: join free at tavara.care/caregiver
Follow Tavara.Care on WhatsApp: ${CHANNEL}`,
};

export const GUIDE_REELS = [FAMILY_GUIDE, CAREGIVER_GUIDE, CAREGIVER_LISTED, OPEN_PROFILE_EXPLAINED, FAMILY_ACCESS_EXPLAINED, WHAT_IS_TAVARA, AGENCY_GUIDE];

/** Build a screening highlight reel from name-free summaries. */
export function buildScreeningReel(ref: string, area: string, sets: { set_title: string; summary: string }[]): GuideReel {
  const slides: GuideSlide[] = [
    { kicker: `Caregiver ${ref}`, title: "Available now", body: area ? `${area}` : undefined },
    ...sets.map((s) => ({ kicker: "Screening answers", title: s.set_title, body: firstSentences(s.summary, 2) })),
    { kicker: "Want to talk to this caregiver?", title: "tavara.care/register", body: `Quote ${ref}` },
  ];
  return {
    id: `screening_${ref}`,
    label: `Screening reel ${ref}`,
    slides,
    caption: `Caregiver ${ref} is available now${area ? ` in ${area}` : ""} 💙

${sets.map((s) => `${s.set_title}: ${firstSentences(s.summary, 2)}`).join("\n\n")}

Families: search tavara.care/register and quote ${ref}.
Follow Tavara.Care on WhatsApp: ${CHANNEL}`,
  };
}

/** First n sentences that pass the privacy check (diagnoses, phones, emails, addresses are skipped). */
export function firstSentences(text: string, n: number): string {
  const parts = (text || "").replace(/\s+/g, " ").trim().match(/[^.!?]+[.!?]+/g) || [text || ""];
  return parts.map((p) => p.trim()).filter((p) => p && !containsUnsafe(p)).slice(0, n).join(" ");
}

export function slideAt(reel: GuideReel, t: number) {
  const starts = slideStarts(reel); let i = 0;
  while (i < reel.slides.length - 1 && t >= starts[i + 1]) i++;
  const len = (starts[i + 1] ?? starts[i] + 1) - starts[i];
  return { index: i, slide: reel.slides[i], localT: Math.max(0, (t - starts[i]) / len) };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(" "); const lines: string[] = []; let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export type GuideAspect = "vertical" | "square";
export const guideSize = (a: GuideAspect = "vertical") => (a === "square" ? { w: 1080, h: 1080 } : { w: GUIDE_W, h: GUIDE_H });

/** Draws one frame at the canvas's own size (1080x1920 vertical or 1080x1080 square). */
export function drawGuideFrame(ctx: CanvasRenderingContext2D, t: number, reel: GuideReel) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const k = H < 1500 ? 0.78 : 1;
  const { index, slide, localT } = slideAt(reel, t);
  if (!slide) { ctx.fillStyle = "#1b5e8a"; ctx.fillRect(0, 0, W, H); return; }
  const font = "Inter, system-ui, sans-serif";
  ctx.fillStyle = index % 2 ? "#0f3d5c" : "#1b5e8a";
  ctx.fillRect(0, 0, W, H);
  // First slide is fully drawn from frame 0 so platforms use the opening text as the cover, never a blank box.
  const a = index === 0 ? 1 : Math.min(1, localT * 5);
  ctx.textAlign = "center"; ctx.textBaseline = "top";
  const maxW = W - 180;
  ctx.font = `800 ${92 * k}px ${font}`; const titleLines = wrap(ctx, slide.title || "", maxW);
  ctx.font = `500 ${54 * k}px ${font}`; const bullets = bodyBullets(slide.body);
  const useBullets = bullets.length > 1;
  const bodyLines: { text: string; bullet: boolean }[] = [];
  for (const b of bullets) wrap(ctx, b, useBullets ? maxW - 70 * k : maxW).forEach((text, j) => bodyLines.push({ text, bullet: useBullets && j === 0 }));
  bodyLines.splice(9);
  const blockH = (slide.kicker ? 100 * k : 0) + titleLines.length * 110 * k + (bodyLines.length ? 30 * k + bodyLines.length * 72 * k + (useBullets ? bullets.length * 14 * k : 0) : 0);
  const footer = 300 * k;
  let y = Math.max(60, (H - footer - blockH) / 2) - (1 - a) * 40;
  ctx.globalAlpha = a;
  if (slide.kicker) { ctx.font = `600 ${52 * k}px ${font}`; ctx.fillStyle = "#f6c560"; ctx.fillText(slide.kicker, W / 2, y); y += 100 * k; }
  ctx.font = `800 ${92 * k}px ${font}`; ctx.fillStyle = "#ffffff";
  for (const l of titleLines) { ctx.fillText(l, W / 2, y); y += 110 * k; }
  if (bodyLines.length) {
    y += 30 * k; ctx.font = `500 ${54 * k}px ${font}`; ctx.fillStyle = "#dbe9f4";
    if (useBullets) {
      ctx.textAlign = "left";
      const bx = Math.max(90, W / 2 - Math.max(...bodyLines.map((l) => ctx.measureText(l.text).width)) / 2 - 35 * k);
      for (const l of bodyLines) {
        if (l.bullet) { y += 14 * k; ctx.fillStyle = "#f6c560"; ctx.beginPath(); ctx.arc(bx + 14 * k, y + 30 * k, 10 * k, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#dbe9f4"; }
        ctx.fillText(l.text, bx + 50 * k, y); y += 72 * k;
      }
      ctx.textAlign = "center";
    } else for (const l of bodyLines) { ctx.fillText(l.text, W / 2, y); y += 72 * k; }
  }
  ctx.globalAlpha = 1;
  const n = reel.slides.length; const gap = 34 * k; const x0 = W / 2 - ((n - 1) * gap) / 2;
  for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(x0 + i * gap, H - 320 * k, (i === index ? 11 : 7) * k, 0, Math.PI * 2); ctx.fillStyle = i <= index ? "#f6c560" : "rgba(255,255,255,0.35)"; ctx.fill(); }
  ctx.font = `700 ${48 * k}px ${font}`; ctx.fillStyle = "#ffffff"; ctx.fillText("tavara.care", W / 2, H - 240 * k);
}

export class RecordingCancelled extends Error { constructor() { super("cancelled"); } }

export async function recordGuideReel(
  canvas: HTMLCanvasElement, reel: GuideReel, onProgress?: (p: number) => void,
  opts: { signal?: AbortSignal; audio?: MediaStreamTrack | null } = {},
) {
  const ctx = canvas.getContext("2d")!;
  const stream = canvas.captureStream(30);
  if (opts.audio) stream.addTrack(opts.audio);
  const types = ["video/mp4;codecs=avc1,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"];
  const mime = types.find((m) => MediaRecorder.isTypeSupported(m)) ?? "video/webm";
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
  const chunks: Blob[] = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise<void>((r) => (rec.onstop = () => r()));
  const total = guideDuration(reel);
  drawGuideFrame(ctx, 0, reel); rec.start(250);
  const start = performance.now();
  let cancelled = false;
  await new Promise<void>((resolve) => {
    const tick = () => {
      if (opts.signal?.aborted) { cancelled = true; return resolve(); }
      const t = (performance.now() - start) / 1000;
      drawGuideFrame(ctx, Math.min(t, total - 0.01), reel); onProgress?.(Math.min(1, t / total));
      if (t >= total) return resolve();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  rec.stop(); await done;
  if (cancelled) throw new RecordingCancelled();
  return { blob: new Blob(chunks, { type: mime.split(";")[0] }), ext: mime.startsWith("video/mp4") ? "mp4" : "webm" };
}

export type GrowthStats = {
  counts?: Record<string, number>;
  regions?: { region: string; n: number }[];
  needs?: { need: string; n: number }[];
};
const nice = (s: string) => s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

/** "Tavara is growing" reel from aggregate, name-free counts only. */
export function buildGrowthReel(s: GrowthStats): GuideReel {
  const c = s.counts ?? {};
  const fam = c.family ?? 0, pro = c.professional ?? 0, com = c.community ?? 0;
  const regions = (s.regions ?? []).slice(0, 4).map((r) => r.region);
  const needs = (s.needs ?? []).slice(0, 4).map((n) => nice(n.need));
  const slides: GuideSlide[] = [
    { kicker: "tavara.care", title: "We are growing", body: `${fam + pro} families and caregivers${com ? `, plus ${com} community members` : ""}, and counting` },
    { kicker: "Families", title: `${fam} families`, body: "Arranging care for someone they love." },
    { kicker: "Care professionals", title: `${pro} caregivers`, body: "Ready to be seen by families who need them." },
    { kicker: "Community", title: `${com} community members`, body: "Neighbours who want to help." },
    ...(regions.length ? [{ kicker: "Where we are", title: regions.join(" · "), body: "Across Trinidad and Tobago." }] : []),
    ...(needs.length ? [{ kicker: "What families need", title: needs.join(", "), body: "Real needs, shared anonymously." }] : []),
    { kicker: "Caring for a parent?", title: "You don't have to do this alone", body: "Find available caregivers and run care in one place." },
    { kicker: "A caregiver?", title: "Be seen by families", body: "One profile, many families. Build your care team." },
    { kicker: "Want to help?", title: "Join the community", body: "Search tavara.care" },
  ];
  return {
    id: "growth",
    label: "Tavara is growing (live numbers)",
    slides,
    caption: `Tavara is growing 💙

${fam} families, ${pro} care professionals and ${com} community members are on tavara.care.
${regions.length ? `We are in ${regions.join(", ")}.\n` : ""}${needs.length ? `Families most often need: ${needs.join(", ").toLowerCase()}.\n` : ""}
Caring for a parent while raising the next generation? You don't have to do this alone.
A caregiver? Be seen by families who need you, and build a care team so you can take a day off.
Want to help? Join the community.

Search tavara.care
Follow Tavara.Care on WhatsApp: ${CHANNEL}`,
  };
}

/** Match story outreach reel. Inputs are the consent-gated, name-free safe need/caregiver payloads only. */
export type MatchStoryNeed = { requestRef?: string; area?: string; region?: string; careTypes?: string[]; skills?: string[]; schedule?: string } | null;
export type MatchStoryCaregiver = { requestRef?: string; area?: string; region?: string; skills?: string[]; qualifications?: string[]; schedule?: string } | null;
const MATCH_OUTCOME: Record<string, { title: string; good: boolean; why?: string }> = {
  contacted: { title: "A caregiver and a family connected", good: true },
  spoke: { title: "They spoke about care", good: true },
  visit_arranged: { title: "A first visit is arranged", good: true },
  care_started: { title: "Care has started", good: true },
  not_a_fit_hours: { title: "They connected, but the hours didn't line up", good: false, why: "hours" },
  not_a_fit_location: { title: "They connected, but the distance didn't work", good: false, why: "location" },
  not_a_fit_other: { title: "They connected, but it wasn't the right fit", good: false, why: "other" },
};
const listOrNull = (a?: string[]) => (a && a.length ? a.slice(0, 4).join(", ") : "");
const hoursOf = (codes?: string) => { if (!codes) return ""; const s = summarizeSchedule(codes); return s.label || s.hours || ""; };

export function buildMatchStoryReel(milestone: string, need: MatchStoryNeed, cg: MatchStoryCaregiver): GuideReel {
  const o = MATCH_OUTCOME[milestone] ?? MATCH_OUTCOME.contacted;
  const area = need?.area || need?.region || cg?.area || cg?.region || "Trinidad and Tobago";
  const familyHours = hoursOf(need?.schedule), cgHours = hoursOf(cg?.schedule);
  const needs = listOrNull(need?.careTypes?.length ? need.careTypes : need?.skills);
  const cgSkills = listOrNull([...(cg?.qualifications ?? []), ...(cg?.skills ?? [])]);
  const slides: GuideSlide[] = [
    { kicker: "Match alert on Tavara", title: area, body: o.title },
    { kicker: "The family", title: needs || "Care at home", body: [familyHours && `Hours: ${familyHours}`, need?.requestRef && `Ref ${need.requestRef}`].filter(Boolean).join("\n") || undefined },
    { kicker: "The caregiver", title: cgSkills || "Professional caregiver", body: [cgHours && `Available: ${cgHours}`, cg?.requestRef && `Ref ${cg.requestRef}`].filter(Boolean).join("\n") || undefined },
  ];
  if (o.good) {
    slides.push({ kicker: "This is how it works", title: "Families and caregivers connect directly", body: "Matched on Tavara. Talking on WhatsApp. No agency in between." });
    slides.push({ kicker: `More care for ${area}`, title: "Need care nearby? Caregivers are here", body: "Caregivers in this area: get listed. Families: see who is available." });
  } else {
    slides.push({ kicker: "Still open", title: "This caregiver is still available", body: [area, cgHours && `Available ${cgHours}`, cgSkills].filter(Boolean).join("\n") });
    slides.push({ kicker: "Still open", title: "This family still needs care", body: [area, familyHours && `Hours ${familyHours}`, needs].filter(Boolean).join("\n") });
    slides.push({ kicker: `Rally around ${area}`, title: o.why === "hours" ? "Can you cover these hours?" : "Could you be the right fit?", body: "Families: support is available. Caregivers: you are needed here." });
  }
  slides.push({ kicker: "Join free", title: "tavara.care/register", body: "Follow Tavara.Care on WhatsApp" });
  const refs = [need?.requestRef && `family ${need.requestRef}`, cg?.requestRef && `caregiver ${cg.requestRef}`].filter(Boolean).join(" and ");
  const caption = o.good
    ? `Match alert in ${area} 💙

${o.title}.
The family needs: ${needs || "care at home"}${familyHours ? `, ${familyHours}` : ""}.
The caregiver offers: ${cgSkills || "professional care"}${cgHours ? `, ${cgHours}` : ""}.

Families in ${area}: caregivers are here. Caregivers: families nearby need you.
Matches and outcomes are never guaranteed. Families and caregivers decide together.

Join free: tavara.care/register${refs ? `\nQuote ${refs}` : ""}
Follow Tavara.Care on WhatsApp: ${CHANNEL}`
    : `Match alert in ${area} 💙

${o.title}. Both are still open:

👩‍⚕️ Caregiver still available: ${cgSkills || "professional caregiver"}${cgHours ? `, ${cgHours}` : ""}
🏡 Family still needs care: ${needs || "care at home"}${familyHours ? `, ${familyHours}` : ""}

${o.why === "hours" ? "Caregivers who can cover these hours, this is your sign." : "Could you be the right fit?"} Families nearby, support is available.
Matches and outcomes are never guaranteed.

Join free: tavara.care/register${refs ? `\nQuote ${refs}` : ""}
Follow Tavara.Care on WhatsApp: ${CHANNEL}`;
  return { id: `match_${milestone}_${need?.requestRef ?? ""}_${cg?.requestRef ?? ""}`, label: "Match alert", slides, caption };
}
