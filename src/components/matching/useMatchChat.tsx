import { useState } from "react";
import { MessageCircle, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { normalizeWhatsApp } from "@/lib/matching/matchChat";

/** Tavara-arranged introduction is a paid admin-help stage (TTD $600), never free. */
export const PAID_INTRO_TTD = 600;
const TAVARA_WA = "18687865357";

type Viewer = "professional" | "family";
interface Pending { label: string; onTavara: () => void }

/**
 * Direct WhatsApp chat between a matched family and caregiver. Opens only when
 * the family has active paid access or the caregiver has an active Open profile
 * (checked server-side by get_match_chat_access). Otherwise explains why and
 * offers two paid paths: unlock direct chat, or a paid Tavara-arranged introduction.
 */
export function useMatchChat(viewer: Viewer) {
  const [locked, setLocked] = useState<Pending | null>(null);

  const startChat = async (otherId: string, label: string, onTavara: () => void) => {
    const { data, error } = await supabase.rpc("get_match_chat_access" as any, { _other_id: otherId });
    if (error) { toast.error("We couldn't open this chat right now. Please try again."); return; }
    const row = Array.isArray(data) ? data[0] : data;
    const digits = row?.allowed ? normalizeWhatsApp(row.phone) : null;
    if (digits) {
      const text = viewer === "professional"
        ? "Hi, I'm a caregiver on Tavara.Care and we were matched. I'd love to hear about your loved one's care needs."
        : "Hi, I'm a family on Tavara.Care and we were matched. I'd love to talk about care for my loved one.";
      window.open(`https://wa.me/${digits}?text=${encodeURIComponent(text)}`, "_blank");
      return;
    }
    if (row?.allowed && !digits) toast.message("They haven't added a WhatsApp number yet, so Tavara will pass on your message.");
    setLocked({ label, onTavara });
  };

  const goUnlock = () => {
    setLocked(null);
    if (viewer === "professional") {
      window.location.hash = "open-profile";
      document.getElementById("open-profile")?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.dispatchEvent(new Event("tavara:open-support"));
      window.location.hash = "support-layer";
    }
  };

  const dialog = (
    <Dialog open={!!locked} onOpenChange={(o) => !o && setLocked(null)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Lock className="h-4 w-4" />Direct chat isn't open yet</DialogTitle>
          <DialogDescription>
            {viewer === "professional"
              ? `${locked?.label ?? "This family"} is actively looking for a caregiver. Direct chat opens once the family opens contact access, or right away when you add an Open profile. Or pay for Tavara to make the introduction for you. Neither guarantees work; families choose who they engage.`
              : `${locked?.label ?? "This caregiver"} hasn't opened their profile for direct contact yet. Open contact access to chat with matched caregivers directly. Or pay for Tavara to make the introduction for you. Neither guarantees a placement.`}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Button className="w-full" onClick={goUnlock}>{viewer === "professional" ? "See Open profile" : "See support options"}</Button>
          <Button variant="outline" className="w-full gap-2 h-auto whitespace-normal py-2" onClick={() => {
            const who = locked?.label ?? (viewer === "professional" ? "a matched family" : "a matched caregiver");
            const text = viewer === "professional"
              ? `Hi Tavara, I'm a caregiver and I'd like a paid Tavara introduction (TTD $${PAID_INTRO_TTD}) to ${who}. Please send me the payment details.`
              : `Hi Tavara, I'm a family and I'd like a paid Tavara introduction (TTD $${PAID_INTRO_TTD}) to ${who}. Please send me the payment details.`;
            window.open(`https://wa.me/${TAVARA_WA}?text=${encodeURIComponent(text)}`, "_blank");
            setLocked(null);
          }}>
            <MessageCircle className="h-4 w-4 shrink-0" />
            Have Tavara introduce you (TTD ${PAID_INTRO_TTD}, paid)
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );

  return { startChat, dialog };
}
