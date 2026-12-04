import { getInitials } from "@/lib/matching/anonymousLabels";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Lock, Briefcase } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/AuthProvider";
import { filterWorkAreaMatches } from "@/lib/matching/filterWorkAreaMatches";

/**
 * Anonymous preview of caregivers who are available now, shown to families
 * before they pay for contact access. No names, photos or contact details.
 */
export const AnonymousCaregiverPreview = ({ onUnlock }: { onUnlock?: () => void }) => {
  const { user } = useAuth();
  const { data = [], isLoading } = useQuery({
    queryKey: ["anon-available-caregivers", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("list_public_available_caregivers" as any);
      if (error) throw error;
      const rows = ((data as any[]) || []).map(row => ({ ...row, id: row.caregiver_id }));
      return user ? filterWorkAreaMatches(rows, user.id) : rows;
    },
  });

  if (isLoading) return <p className="text-sm text-muted-foreground text-center py-4">Looking for caregivers available now...</p>;
  if (data.length === 0) return null;

  const shown = data.slice(0, 3);
  const unlock = () => {
    onUnlock?.();
    window.dispatchEvent(new Event("tavara:open-support"));
    window.location.hash = "support-layer";
  };

  return (
    <div className="space-y-3" data-testid="anon-caregiver-preview">
      <div>
        <h3 className="text-lg font-semibold">{data.length} caregivers are available now</h3>
        <p className="text-sm text-muted-foreground">Real caregivers on Tavara today. Contact details stay private until you open access.</p>
      </div>
      {shown.map((c, i) => (
        <div key={c.caregiver_id} className="rounded-lg border bg-white p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-medium">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">{getInitials(c.first_name, "C")}</span>
              {c.first_name || "Caregiver"}
            </span>
            <Badge variant="outline" className="gap-1"><Lock className="h-3 w-3" />Private</Badge>
          </div>
          <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
            {c.location && <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{c.location}</span>}
            {c.years_of_experience && <span className="flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" />{c.years_of_experience} experience</span>}
          </div>
          {Array.isArray(c.care_services) && c.care_services.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {c.care_services.slice(0, 4).map((s: string) => <Badge key={s} variant="secondary">{s}</Badge>)}
            </div>
          )}
        </div>
      ))}
      <div className="rounded-lg border-2 border-primary bg-primary/5 p-3 space-y-2">
        <p className="text-sm">Open access to see who they are, read their references and contact them directly. You choose who comes into your home. Access does not guarantee a placement.</p>
        <Button className="w-full" onClick={unlock}>See support options</Button>
      </div>
    </div>
  );
};
