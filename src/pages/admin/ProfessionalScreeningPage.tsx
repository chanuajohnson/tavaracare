
import React from 'react';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { ProfessionalScreeningPanel } from '@/components/admin/ProfessionalScreeningPanel';
import { ScreeningTemplateBuilder } from '@/components/admin/ScreeningTemplateBuilder';
import { ScreeningSessionManager } from '@/components/admin/ScreeningSessionManager';
import { toast } from 'sonner';

const SCREENING_REVIEW_NOTICE = "Tavara and families on paid plans looking to arrange care review your submitted answers. Please answer clearly and accurately, without sharing private details about people you have supported.";

export default function ProfessionalScreeningPage() {
  const handleSendScreening = (candidateId: string, candidateName: string, link: string, phone: string, sessionPosition?: number, totalSessions?: number, templateName?: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const templateLabel = templateName ? `: "${templateName}"` : '';
    const positionLine = (sessionPosition && totalSessions)
      ? `\n📋 Question set ${sessionPosition} of ${totalSessions}${templateLabel}. Each set covers a different area.\n`
      : '';
    const message = encodeURIComponent(
      `Hi ${candidateName}! It's the Tavara Team 💙\n\nPlease complete this screening question set.\n${positionLine}\n${SCREENING_REVIEW_NOTICE}\n\nAnswer by voice or text here:\n${link}\n\nThank you! 🙏`
    );
    const whatsappUrl = `https://api.whatsapp.com/send/?phone=${cleanPhone}&text=${message}`;
    window.open(whatsappUrl, '_blank');
    toast.success(`WhatsApp opened for ${candidateName} screening`);
  };

  const handleResendScreening = (candidateId: string, candidateName: string, link: string, phone: string, sessionPosition?: number, totalSessions?: number, templateName?: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const templateLabel = templateName ? `: "${templateName}"` : '';
    const positionLine = (sessionPosition && totalSessions)
      ? `\n📋 Question set ${sessionPosition} of ${totalSessions}${templateLabel}. Each set covers a different area.\n`
      : '';
    const message = encodeURIComponent(
      `Hi ${candidateName}! It's the Tavara Team 💙\n\nPlease redo this screening question set with a little more detail so your experience is clear.\n${positionLine}\n${SCREENING_REVIEW_NOTICE}\n\nAnswer by voice or text here:\n${link}\n\nThank you for your patience! 🙏`
    );
    const whatsappUrl = `https://api.whatsapp.com/send/?phone=${cleanPhone}&text=${message}`;
    window.open(whatsappUrl, '_blank');
    toast.success(`WhatsApp opened for ${candidateName}'s resubmission nudge`);
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        breadcrumbItems={[
          { label: "Admin Dashboard", path: "/dashboard/admin" },
          { label: "Caregiver Screening", path: "/admin/caregiver-screening" }
        ]}
      />
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Caregiver Screening</h1>
          <p className="text-muted-foreground mb-8">
            Manage professional references, schedule head nurse interviews, send voice screening questionnaires, and record outcomes.
          </p>
        </div>

        {/* Voice Screening Sessions */}
        <ScreeningSessionManager onSendScreening={handleSendScreening} onResendScreening={handleResendScreening} />

        {/* Screening Templates */}
        <ScreeningTemplateBuilder />

        {/* Traditional Screening Panel */}
        <ProfessionalScreeningPanel />
      </div>
    </div>
  );
}
