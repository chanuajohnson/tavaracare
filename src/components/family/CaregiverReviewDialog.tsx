import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { CaregiverVettingDetails } from "./CaregiverVettingDetails";

export function CaregiverReviewDialog({ caregiverId, open, onOpenChange }: { caregiverId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
      <DialogHeader><DialogTitle>Review caregiver</DialogTitle><DialogDescription>Screening answers, references and verification documents</DialogDescription></DialogHeader>
      {open && <CaregiverVettingDetails key={caregiverId} caregiverId={caregiverId} />}
    </DialogContent>
  </Dialog>;
}