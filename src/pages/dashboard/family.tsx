
import { useEffect } from 'react';
import { useAuth } from "@/components/providers/AuthProvider";
import { useNavigate } from 'react-router-dom';
import { ScheduleVisitModal } from "@/components/family/ScheduleVisitModal";
import { CancelVisitModal } from "@/components/family/CancelVisitModal";
import { useEnhancedJourneyProgress } from "@/hooks/useEnhancedJourneyProgress";
import FamilyDashboard from "@/components/family/FamilyDashboard";
import { PlatformPositioningDisclaimer } from "@/components/shared/PlatformPositioningDisclaimer";
import { FreePlanReturnBanner } from "@/components/family/dashboard/FreePlanReturnBanner";
import { LimitedAccessBanner } from "@/components/family/dashboard/LimitedAccessBanner";
import { PaymentRecordsBanner } from "@/components/family/dashboard/PaymentRecordsBanner";
import { MatchAccessGate } from "@/components/family/MatchAccessGate";

export default function FamilyDashboardPage() {
  const { user, userRole } = useAuth();
  const {
    loading,
    showScheduleModal,
    setShowScheduleModal,
    showCancelVisitModal,
    setShowCancelVisitModal,
    visitDetails,
    onVisitScheduled,
    onVisitCancelled
  } = useEnhancedJourneyProgress();

  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      console.log('No user found, redirecting to auth');
      navigate('/auth');
      return;
    }
    // Role guard: redirect non-family users to their correct dashboard
    if (userRole && userRole !== 'family') {
      console.log(`User role is "${userRole}", redirecting to correct dashboard`);
      const roleRoutes: Record<string, string> = {
        professional: '/dashboard/professional',
        community: '/dashboard/community',
        admin: '/dashboard/admin',
      };
      navigate(roleRoutes[userRole] || '/');
    }
  }, [user, userRole, navigate]);

  // Add debugging for journey progress
  useEffect(() => {
    console.log('FamilyDashboardPage: Current journey progress status loaded, loading =', loading);
    
    return () => {
      console.log('FamilyDashboardPage: Component unmounting');
    };
  }, [loading]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="mx-auto max-w-7xl py-6 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Family Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Welcome to your care management hub.
          </p>
        </div>
      </header>

      <main className="container mx-auto px-4 pb-8">
        <LimitedAccessBanner />
        <PaymentRecordsBanner />
        <div id="family-caregiver-matches" className="mt-6"><MatchAccessGate /></div>
        <FreePlanReturnBanner />
        <FamilyDashboard />
        <PlatformPositioningDisclaimer variant="compact" />
      </main>

      <ScheduleVisitModal
        open={showScheduleModal}
        onOpenChange={setShowScheduleModal}
        onVisitScheduled={onVisitScheduled}
      />

      <CancelVisitModal
        open={showCancelVisitModal}
        onOpenChange={setShowCancelVisitModal}
        visitDetails={visitDetails}
        onCancel={onVisitCancelled}
      />
    </div>
  );
}
