import { useState } from "react";
import { MessageCircle, Lock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { normalizeWhatsApp } from "@/lib/matching/matchChat";
import { useNavigate } from "react-router-dom";
import { getViewAs } from "@/lib/admin/viewAs";
import { useTracking } from "@/hooks/useTracking";



type Viewer = "professional" | "family";
interface Pending { label: string; onTavara: () => void }

/**
 * Direct WhatsApp chat between a matched family and caregiver. Opens only when
 * the family has active paid access or the caregiver has an active Open profile
 * (checked server-side by get_match_chat_access). Otherwise explains why and
 * invites them to subscribe: caregivers to Open profile, families to a support layer
 * (including the existing Tavara coordinates tier). No free introductions.
 */
export function useMatchChat(viewer: Viewer) {
  const navigate = useNavigate();
  const [locked, setLocked] = useState<Pending | null>(null);
  const { trackEngagement } = useTracking();
  const track = (outcome: string, otherId: string) => trackEngagement(`match_chat_${outcome}` as any, { other_id: otherId, viewer });

  const startChat = async (otherId: string, label: string, onTavara: () => void) => {
    // Admin "View as": check the viewed user's access, never open their chat.
    const viewAs = getViewAs();
    if (viewAs) {
      const { data, error } = await supabase.rpc("get_match_chat_access_as" as any, { _other_id: otherId, _as_user: viewAs.userId });
      if (error) { toast.error("Couldn't check chat access for this user."); return; }
      const r = Array.isArray(data) ? data[0] : data;
      if (r?.allowed) toast.success(`${viewAs.name} can chat with this match directly on WhatsApp (${r.reason === "contact_trial" ? "contact trial" : "paid access"}). Look-only mode, so it won't open here.`);
      else setLocked({ label, onTavara });
      return;
    }
    const { data, error } = await supabase.rpc("get_match_chat_access" as any, { _other_id: otherId });
    if (error) { toast.error("We couldn't open this chat right now. Please try again."); return; }
    const row = Array.isArray(data) ? data[0] : data;
    const digits = row?.allowed ? normalizeWhatsApp(row.phone) : null;
    if (digits) {
      const text = viewer === "professional"
        ? "Hi, I'm a caregiver on Tavara.Care and we were matched. I'd love to hear about your loved one's care needs."
        : "Hi, I'm a family on Tavara.Care and we were matched. I'd love to talk about care for my loved one.";
      const url = `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
      // Phone browsers block window.open after an awaited access check (no longer a direct tap),
      // so fall back to navigating this tab, which hands off to the WhatsApp app.
      const win = window.open(url, "_blank");
      track("opened", otherId);
      if (!win) window.location.href = url;
      return;
    }
    if (row?.allowed && !digits) {
      track("no_number", otherId);
      toast.message("They haven't added a WhatsApp number yet, so direct chat is unavailable. You can return to your matches and choose another family or caregiver.");
      return;
    }
    track("locked", otherId);
    setLocked({ label, onTavara });
  };

  const goUnlock = () => {
    setLocked(null);
    if (viewer === "professional") {
      const section = document.getElementById("open-profile");
      if (section) {
        window.location.hash = "open-profile";
        section.scrollIntoView({ behavior: "smooth" });
      } else {
        navigate("/dashboard/professional#open-profile");
      }
    } else {
      const section = document.getElementById("support-layer");
      if (section) {
        window.dispatchEvent(new Event("tavara:open-support"));
        window.location.hash = "support-layer";
        section.scrollIntoView({ behavior: "smooth" });
      } else {
        navigate("/dashboard/family#support-layer");
      }
    }
  };

  const dialog = (
    <Dialog open={!!locked} onOpenChange={(o) => !o && setLocked(null)}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2"><Lock className="h-4 w-4" />Direct chat isn't open yet</DialogTitle>
          <DialogDescription>
            {viewer === "professional"
              ? `Direct chat with ${locked?.label ?? "this family"} opens with qualifying paid access. You can also request a one-time seven-day contact trial, which starts only after Tavara approves it. The trial does not release private records or guarantee a reply or care arrangement.`
              : `Direct chat with ${locked?.label ?? "this caregiver"} needs qualifying contact access. Choose a support layer, or request a one-time seven-day contact trial that starts after Tavara approves it. The trial is contact-only and does not include private-record access or Tavara coordination. Neither option guarantees a care arrangement.`}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Button className="w-full h-auto whitespace-normal" onClick={goUnlock}>{viewer === "professional" ? "Open profile or seven-day free trial" : "Support options or seven-day free trial"}</Button>
          {viewer === "family" && (
            <Button variant="outline" className="w-full gap-2 h-auto whitespace-normal py-2" onClick={goUnlock}>
              <MessageCircle className="h-4 w-4 shrink-0" />
              Have Tavara coordinate for you (from $1,019 TTD / $150 USD a month)
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );

  return { startChat, dialog };
}
