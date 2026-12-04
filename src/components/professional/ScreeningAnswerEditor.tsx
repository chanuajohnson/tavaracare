import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Pencil, History } from "lucide-react";
import { toast } from "sonner";

interface Answer { question_index: number; question: string; text_response: string | null; transcript: string | null; edited_at?: string | null }
interface Edit { question_index: number; previous_text: string | null; edited_at: string }

// Caregivers may improve a finished answer; every edit keeps the earlier wording, which families can open.
export function ScreeningAnswerEditor({ sessionId, title, open, onOpenChange }: { sessionId: string; title: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [answers, setAnswers] = useState<Answer[] | null>(null);
  const [edits, setEdits] = useState<Edit[]>([]);
  const [editing, setEditing] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!open) return;
    let live = true;
    Promise.all([
      supabase.from("screening_sessions").select("responses").eq("id", sessionId).maybeSingle(),
      (supabase.from as any)("screening_answer_edits").select("question_index,previous_text,edited_at").eq("session_id", sessionId).order("edited_at"),
    ]).then(([s, e]: any[]) => {
      if (!live) return;
      setAnswers(Array.isArray(s.data?.responses) ? s.data.responses : []);
      setEdits(e.data ?? []);
    });
    return () => { live = false; };
  }, [open, sessionId, reload]);

  const save = async (index: number) => {
    setSaving(true);
    const { error } = await (supabase.rpc as any)("edit_screening_answer", { p_session: sessionId, p_question_index: index, p_text: draft });
    setSaving(false);
    if (error) { toast.error(error.message || "Your edit could not be saved."); return; }
    toast.success("Answer updated. Families can see it was edited.");
    setEditing(null);
    setReload(r => r + 1);
  };

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
      <DialogHeader><DialogTitle>{title}</DialogTitle>
        <DialogDescription>You can improve an answer or add something you missed. Families who review your answers will see an "Edited" label and can open your earlier wording, so everything stays transparent.</DialogDescription></DialogHeader>
      {!answers ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />Loading your answers</p> :
      <div className="space-y-5">{answers.map((a, i) => {
        const history = edits.filter(e => e.question_index === i);
        const text = a.text_response?.trim() || a.transcript?.trim() || "";
        return <div key={i} className="space-y-2 border-b pb-4 min-w-0">
          <h4 className="text-sm font-medium break-words">{i + 1}. {a.question}</h4>
          {editing === i ? <>
            <Textarea rows={5} maxLength={5000} value={draft} onChange={e => setDraft(e.target.value)} aria-label={`Edit answer ${i + 1}`} />
            <div className="flex gap-2"><Button size="sm" disabled={saving || !draft.trim() || draft.trim() === text} onClick={() => save(i)}>{saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}Save edit</Button><Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancel</Button></div>
          </> : <>
            <p className="text-sm whitespace-pre-wrap break-words text-muted-foreground">{text || "No written answer yet."}</p>
            <Button size="sm" variant="outline" onClick={() => { setEditing(i); setDraft(text); }}><Pencil className="h-3.5 w-3.5 mr-1" />Edit</Button>
          </>}
          {history.length > 0 && <details className="text-xs"><summary className="cursor-pointer text-muted-foreground flex items-center gap-1"><History className="h-3 w-3" />Edited · See edits ({history.length})</summary>
            <ol className="mt-2 space-y-2 border-l-2 pl-3">{history.map((h, k) => <li key={k}><p className="text-muted-foreground">{new Date(h.edited_at).toLocaleString("en-GB")}, earlier answer:</p><p className="whitespace-pre-wrap break-words line-through">{h.previous_text || "(no earlier text)"}</p></li>)}</ol></details>}
        </div>;
      })}</div>}
    </DialogContent>
  </Dialog>;
}
