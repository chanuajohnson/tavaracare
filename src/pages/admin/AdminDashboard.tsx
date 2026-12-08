
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { MessageSquare, Users, Calendar, TrendingUp, BarChart, BarChart3, Clock, Video, MessageCircle, Settings, UserCheck, MapPin, Link2, Shield, HeartHandshake, ClipboardCheck, DollarSign, Tag, Calculator, FileText, ShieldCheck, Film } from "lucide-react";
import { AdminUserManagement } from "@/components/admin/AdminUserManagement";
import { AdminFocusBoard } from "@/components/admin/AdminFocusBoard";
import { QuizLeadsPanel } from "@/components/admin/QuizLeadsPanel";
import { FeatureInterestTracker } from "@/components/admin/FeatureInterestTracker";
import { FeedbackManagement } from "@/components/admin/FeedbackManagement";
import { UnifiedMatchingInterface } from "@/components/admin/UnifiedMatchingInterface";
import { MatchRecalculationLog } from '@/components/admin/MatchRecalculationLog';
import { ManualAssignmentTrigger } from '@/components/debug/ManualAssignmentTrigger';
import { supabase } from '@/integrations/supabase/client';
import { backfillAvailableCaregiverMatches } from '@/utils/admin/manualMatchRecalculation';
import { toast } from 'sonner';
import { RefreshCw } from 'lucide-react';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [pendingSchedulingCount, setPendingSchedulingCount] = useState(0);
  const [showMatchingInterface, setShowMatchingInterface] = useState(false);
  const [pendingMatchesCount, setPendingMatchesCount] = useState(0);

  const fetchPendingSchedulingCount = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id', { count: 'exact' })
        .eq('ready_for_admin_scheduling', true)
        .eq('visit_scheduling_status', 'ready_to_schedule');

      if (error) throw error;
      // Tavara only arranges visits for families paying for "Tavara coordinates
      // for you"; every other family plans visits directly with the caregiver.
      const ids = (data ?? []).map((r: any) => r.id);
      let count = 0;
      if (ids.length) {
        const { data: paid } = await supabase.from('family_layer_access').select('family_id')
          .in('family_id', ids).eq('layer', 'coordination').eq('status', 'active');
        count = paid?.length ?? 0;
      }
      setPendingSchedulingCount(count);
    } catch (error) {
      console.error('Error fetching pending scheduling count:', error);
    }
  };

  const fetchPendingMatchesCount = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id', { count: 'exact' })
        .eq('role', 'family')
        .is('manual_match_assigned', false);

      if (error) throw error;
      setPendingMatchesCount(data?.length || 0);
    } catch (error) {
      console.error('Error fetching pending matches count:', error);
    }
  };

  useEffect(() => {
    fetchPendingSchedulingCount();
    fetchPendingMatchesCount();
    
    // Refresh counts every 30 seconds
    const interval = setInterval(() => {
      fetchPendingSchedulingCount();
      fetchPendingMatchesCount();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleHeroVideoClick = () => {
    navigate('/admin/hero-video-management');
  };

  const handleVisitScheduleClick = () => {
    // Navigate directly to the queue tab if there are pending requests
    if (pendingSchedulingCount > 0) {
      navigate('/admin/visit-schedule#queue');
    } else {
      navigate('/admin/visit-schedule');
    }
  };

  const handleFeedbackClick = () => {
    navigate('/admin/feedback');
  };

  const handleJourneyClick = () => {
    navigate('/admin/user-journey');
  };

  const handleWhatsAppNudgeClick = () => {
    navigate('/admin/whatsapp-nudge');
  };

  const handlePlatformAnalyticsClick = () => {
    navigate('/admin/platform-analytics');
  };

  const handleShiftManagementClick = () => {
    navigate('/admin/shift-management');
  };

  const handleMatchingClick = () => {
    setShowMatchingInterface(true);
  };

  const handleFlyerLocationsClick = () => {
    navigate('/admin/flyer-locations');
  };

  const handleCampaignLinksClick = () => {
    navigate('/admin/campaign-links');
  };

  const handleScreeningClick = () => {
    navigate('/admin/caregiver-screening');
  };

  const handleFamilyCarePlansClick = () => {
    navigate('/admin/family-care-plans');
  };

  const handleOnboardingChecklistClick = () => {
    navigate('/admin/onboarding-checklist');
  };

  const handleUnitEconomicsClick = () => {
    navigate('/admin/unit-economics');
  };

  const handlePricingCatalogClick = () => {
    navigate('/admin/pricing-catalog');
  };

  const handleLifecycleCostClick = () => {
    navigate('/admin/lifecycle-cost');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage users, monitor engagement, and track platform health.
        </p>
      </div>

      <AdminFocusBoard />

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-4 mb-8">
        <Button
          onClick={handleMatchingClick}
          className="h-20 flex flex-col items-center justify-center gap-2 relative"
          variant="outline"
        >
          <UserCheck className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Caregiver Matching</span>
          {pendingMatchesCount > 0 && (
            <div className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
              {pendingMatchesCount}
            </div>
          )}
        </Button>
        <Button
          onClick={handleHeroVideoClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <Video className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Hero Video Management</span>
        </Button>

        <Button
          onClick={handleVisitScheduleClick}
          className="h-20 flex flex-col items-center justify-center gap-2 relative"
          variant="outline"
        >
          <Calendar className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Visit Schedule Management</span>
          {pendingSchedulingCount > 0 && (
            <div className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center">
              {pendingSchedulingCount}
            </div>
          )}
        </Button>

        <Button
          onClick={handleShiftManagementClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <Settings className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Shift Configuration</span>
        </Button>

        <Button
          onClick={handleWhatsAppNudgeClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <MessageCircle className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">WhatsApp Nudge System</span>
        </Button>
        
        <Button
          onClick={handleFeedbackClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <MessageSquare className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">TAVARA Feedback</span>
        </Button>
        
        <Button
          onClick={handleJourneyClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <TrendingUp className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">User Journey Analytics</span>
        </Button>
        
        <Button
          onClick={handlePlatformAnalyticsClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <BarChart className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Platform Analytics</span>
        </Button>

        <Button
          onClick={handleFlyerLocationsClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <MapPin className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Flyer Locations</span>
        </Button>

        <Button
          onClick={handleCampaignLinksClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <Link2 className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Campaign Links</span>
        </Button>

        <Button
          onClick={handleScreeningClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <Shield className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Caregiver Screening</span>
        </Button>

        <Button
          onClick={handleFamilyCarePlansClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <HeartHandshake className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Family Care Plans</span>
        </Button>

        <Button
          onClick={handleOnboardingChecklistClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <ClipboardCheck className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Onboarding Checklist</span>
        </Button>

        <Button
          onClick={handleUnitEconomicsClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <DollarSign className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Unit Economics</span>
        </Button>

        <Button
          onClick={handlePricingCatalogClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <Tag className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Pricing Catalog</span>
        </Button>

        <Button
          onClick={handleLifecycleCostClick}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <Calculator className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Lifecycle Cost</span>
        </Button>

        <Button
          onClick={() => navigate('/admin/blog')}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <FileText className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Blog Management</span>
        </Button>

        <Button
          onClick={() => navigate('/admin/blog/analytics')}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <BarChart3 className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Marketing Analytics</span>
        </Button>

        <Button
          onClick={() => navigate('/admin/language-guardrails')}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <ShieldCheck className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Language Guardrails</span>
        </Button>

        <Button
          onClick={() => navigate('/admin/video-studio')}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <Film className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Video Studio</span>
        </Button>

        <Button
          onClick={() => navigate('/admin/reels')}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <Film className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Reel Studio</span>
        </Button>

        <Button
          onClick={() => navigate('/admin/care-coverage')}
          className="h-20 flex flex-col items-center justify-center gap-2"
          variant="outline"
        >
          <Film className="h-6 w-6" />
          <span className="text-sm font-medium text-center leading-tight line-clamp-2 px-1">Care Coverage Map</span>
        </Button>
      </div>

      {/* Pending Scheduling Requests Alert */}
      {pendingSchedulingCount > 0 && (
        <Card className="mb-8 border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-orange-600" />
              <div className="flex-1">
                <p className="font-medium text-orange-800">
                  {pendingSchedulingCount} paid coordination {pendingSchedulingCount === 1 ? 'family is' : 'families are'} waiting for a visit
                </p>
                <p className="text-sm text-orange-600">
                  Only families on "Tavara coordinates for you" are counted. Other families arrange visits with caregivers themselves.
                </p>
              </div>
              <Button 
                onClick={handleVisitScheduleClick}
                size="sm"
                className="bg-orange-600 hover:bg-orange-700"
              >
                Review Requests
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      <div className="grid gap-8">
        {/* User Management */}
        <AdminUserManagement />

        {/* Quiz Leads (anonymous Care Readiness Check completers) */}
        <QuizLeadsPanel />

        {/* Feature Interest Tracking */}
        <Card>
          <CardHeader>
            <CardTitle>Feature Interest Tracking</CardTitle>
          </CardHeader>
          <CardContent>
            <FeatureInterestTracker />
          </CardContent>
        </Card>

        {/* Feedback Management */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <FeedbackManagement />
          </CardContent>
        </Card>

        {/* Match Recalculation Log */}
        <MatchRecalculationLog />

        {/* Debug Assignment Function */}
        <Card>
          <CardHeader>
            <CardTitle>Debug Assignment Function</CardTitle>
          </CardHeader>
          <CardContent>
            <ManualAssignmentTrigger />
          </CardContent>
        </Card>
      </div>

      {/* Unified Matching Interface Modal */}
      <Dialog open={showMatchingInterface} onOpenChange={setShowMatchingInterface}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <UnifiedMatchingInterface
            onClose={() => setShowMatchingInterface(false)}
            onMatchAssigned={() => {
              setShowMatchingInterface(false);
              fetchPendingMatchesCount();
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
