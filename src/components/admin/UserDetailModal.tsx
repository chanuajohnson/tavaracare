
import React, { useState, useEffect, useRef } from 'react';
import { FamilyReadinessSnapshot } from '@/components/admin/family/FamilyReadinessSnapshot';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { SocialConsentToggle } from './SocialConsentToggle';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { PRODUCTION_BASE_URL } from '@/utils/urlConstants';
import { User, Mail, Phone, MapPin, Calendar, Users, Activity, CheckCircle2, Clock, Circle, FileText, Download, Share, Shield, Eye, Trash2, Pill, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { UserMatchingActions } from './UserMatchingActions';
import { MatchingStatusToggle } from './MatchingStatusToggle';
import { useSharedFamilyJourneyData } from '@/hooks/useSharedFamilyJourneyData';
import { useSpecificUserProfessionalProgress } from '@/hooks/useSpecificUserProfessionalProgress';
import { useUserSpecificProgress } from '@/hooks/useUserSpecificProgress';
import { useComprehensiveUserData } from '@/hooks/admin/useComprehensiveUserData';
import { downloadUserReport, type ReportOptions } from '@/services/admin/userReportGenerator';
import type { UserRole } from '@/types/userRoles';
import { UserNudgeTab } from './UserNudgeTab';
import { AdminScreeningTab, AdminReelsTab } from './user/AdminScreeningReelsTabs';
import { AdminFamilyLayerTab } from './user/AdminFamilyLayerTab';
import { AdminOpenProfileTab } from './user/AdminOpenProfileTab';
import { AdminCareLogsTab } from './AdminCareLogsTab';
import { ProfessionalActivityTab } from './ProfessionalActivityTab';
import { UserActivityPanel } from './UserActivityPanel';

// Import formatting functions from the PDF generator to ensure UI consistency
const formatCareSchedule = (careSchedule: string | null): string => {
  if (!careSchedule) return 'Not specified';
  
  const scheduleMap: Record<string, string> = {
    'mon_fri_8am_4pm': 'Monday-Friday, 8:00 AM - 4:00 PM',
    'mon_fri_8am_6pm': 'Monday-Friday, 8:00 AM - 6:00 PM', 
    'mon_fri_6am_6pm': 'Monday-Friday, 6:00 AM - 6:00 PM',
    'sat_sun_6am_6pm': 'Saturday-Sunday, 6:00 AM - 6:00 PM',
    'sat_sun_8am_4pm': 'Saturday-Sunday, 8:00 AM - 4:00 PM',
    'weekday_evening_4pm_6am': 'Weekday Evening, 4:00 PM - 6:00 AM',
    'weekday_evening_4pm_8am': 'Weekday Evening, 4:00 PM - 8:00 AM',
    'weekday_evening_5pm_5am': 'Weekday Evening, 5:00 PM - 5:00 AM',
    'weekday_evening_5pm_8am': 'Weekday Evening, 5:00 PM - 8:00 AM',
    'weekday_evening_6pm_6am': 'Weekday Evening, 6:00 PM - 6:00 AM',
    'weekday_evening_6pm_8am': 'Weekday Evening, 6:00 PM - 8:00 AM',
    'weekend_evening_4pm_6am': 'Weekend Evening, 4:00 PM - 6:00 AM',
    'weekend_evening_6pm_6am': 'Weekend Evening, 6:00 PM - 6:00 AM',
    'flexible': 'Flexible/On-Demand',
    'live_in_care': 'Live-In Care',
    '24_7_care': '24/7 Care',
    'around_clock_shifts': 'Around-the-Clock Shifts',
    'other': 'Custom Schedule'
  };

  const schedules = careSchedule.split(',').map(s => s.trim());
  return schedules.map(s => scheduleMap[s] || s).join(', ');
};

const formatArray = (arr: any[] | null | undefined, fallback: string = 'None specified'): string => {
  if (!arr || arr.length === 0) return fallback;
  return arr.join(', ');
};

const formatBoolean = (value: boolean | null | undefined): string => {
  if (value === null || value === undefined) return 'Not specified';
  return value ? 'Yes' : 'No';
};

interface UserDetailModalProps {
  user: any;
  isOpen: boolean;
  onClose: () => void;
  onUserUpdate: () => void;
}

export const UserDetailModal: React.FC<UserDetailModalProps> = ({
  user,
  isOpen,
  onClose,
  onUserUpdate
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [careNeeds, setCareNeeds] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [anonymousReport, setAnonymousReport] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [userMedications, setUserMedications] = useState<Array<{ id: string; name: string; dosage?: string; medication_type?: string }>>([]);
  const [userCarePlans, setUserCarePlans] = useState<Array<{ id: string; title: string; status: string | null }>>([]);

  // Only call hooks when user and role are valid
  const shouldCallFamilyHook = user?.role === 'family' && user?.id;
  const shouldCallProfessionalHook = user?.role === 'professional' && user?.id;
  const shouldCallOtherHook = user?.role && user?.role !== 'family' && user?.role !== 'professional' && user?.id;

  // Use hooks conditionally with proper fallbacks
  const familyProgress = useSharedFamilyJourneyData(shouldCallFamilyHook ? user.id : '');
  const professionalProgress = useSpecificUserProfessionalProgress(shouldCallProfessionalHook ? user.id : '');
  const otherProgress = useUserSpecificProgress(
    shouldCallOtherHook ? user.id : '', 
    shouldCallOtherHook ? (user.role as UserRole) : 'family'
  );

  // Comprehensive user data for reports
  const { data: comprehensiveData, loading: dataLoading } = useComprehensiveUserData(
    user?.id || '', 
    user?.role
  );

  // Safely choose the appropriate progress data with comprehensive null checks
  const getJourneyProgress = () => {
    if (!user?.role || !user?.id) {
      return {
        loading: false,
        completionPercentage: 0,
        nextStep: null,
        steps: []
      };
    }

    if (user.role === 'family' && familyProgress) {
      return {
        loading: familyProgress.loading || false,
        completionPercentage: familyProgress.completionPercentage || 0,
        nextStep: familyProgress.nextStep || null,
        steps: Array.isArray(familyProgress.steps) ? familyProgress.steps : []
      };
    }

    if (user.role === 'professional' && professionalProgress) {
      return {
        loading: professionalProgress.loading || false,
        completionPercentage: professionalProgress.completionPercentage || 0,
        nextStep: professionalProgress.nextStep || null,
        steps: Array.isArray(professionalProgress.steps) ? professionalProgress.steps : []
      };
    }

    if (otherProgress) {
      return {
        loading: otherProgress.loading || false,
        completionPercentage: otherProgress.completionPercentage || 0,
        nextStep: otherProgress.nextStep || null,
        steps: Array.isArray(otherProgress.steps) ? otherProgress.steps : []
      };
    }

    // Fallback for any case
    return {
      loading: false,
      completionPercentage: 0,
      nextStep: null,
      steps: []
    };
  };

  const journeyProgress = getJourneyProgress();

  useEffect(() => {
    if (user && isOpen) {
      fetchUserDetails();
    }
  }, [user, isOpen]);

  // Fetch medications for family users
  useEffect(() => {
    if (!user || !isOpen || user.role !== 'family') {
      setUserMedications([]);
      return;
    }
    const loadMeds = async () => {
      try {
        const { data: carePlans } = await supabase
          .from("care_plans")
          .select("id")
          .eq("family_id", user.id);
        if (!carePlans || carePlans.length === 0) {
          setUserMedications([]);
          return;
        }
        const { data: meds } = await supabase
          .from("medications")
          .select("id, name, dosage, medication_type")
          .in("care_plan_id", carePlans.map(cp => cp.id))
          .order("name");
        setUserMedications(meds || []);
      } catch {
        setUserMedications([]);
      }
    };
    loadMeds();
  }, [user, isOpen]);

  // Fetch care plans for family users
  useEffect(() => {
    if (!user || !isOpen || user.role !== 'family') {
      setUserCarePlans([]);
      return;
    }
    const loadCarePlans = async () => {
      try {
        const { data } = await supabase
          .from('care_plans')
          .select('id, title, status')
          .eq('family_id', user.id)
          .order('created_at', { ascending: false });
        setUserCarePlans(data || []);
      } catch {
        setUserCarePlans([]);
      }
    };
    loadCarePlans();
  }, [user, isOpen]);

  const fetchUserDetails = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Fetch care needs for family users
      if (user.role === 'family') {
        const { data: needs, error: needsError } = await supabase
          .from('care_needs_family')
          .select('*')
          .eq('profile_id', user.id)
          .maybeSingle();

        if (needsError && needsError.code !== 'PGRST116') {
          console.error('Error fetching care needs:', needsError);
        } else {
          setCareNeeds(needs);
        }
      }
    } catch (error) {
      console.error('Error fetching user details:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = () => {
    const percentage = journeyProgress?.completionPercentage || 0;
    if (percentage >= 100) return 'text-green-600';
    if (percentage >= 50) return 'text-blue-600';
    if (percentage > 0) return 'text-yellow-600';
    return 'text-gray-600';
  };

  const getStatusIcon = () => {
    const percentage = journeyProgress?.completionPercentage || 0;
    if (percentage >= 100) return <CheckCircle2 className="h-5 w-5 text-green-600" />;
    if (percentage >= 50) return <Clock className="h-5 w-5 text-blue-600" />;
    return <Circle className="h-5 w-5 text-yellow-600" />;
  };

  const getProgressLabel = () => {
    const percentage = journeyProgress?.completionPercentage || 0;
    if (percentage >= 100) return "Journey Complete";
    if (journeyProgress?.nextStep?.title) return journeyProgress.nextStep.title;
    return "Getting Started";
  };

  const handleGenerateReport = async () => {
    if (!comprehensiveData) {
      toast.error('User data not available for report generation');
      return;
    }

    setReportLoading(true);
    try {
      const reportOptions: ReportOptions = {
        anonymous: anonymousReport,
        includePersonalDetails: !anonymousReport,
        includeAssessmentData: true,
        includeChatHistory: true
      };

      const fileName = await downloadUserReport(comprehensiveData, reportOptions);
      toast.success(`Report generated: ${fileName}`);
    } catch (error) {
      console.error('Error generating report:', error);
      toast.error('Failed to generate report');
    } finally {
      setReportLoading(false);
    }
  };

  const handleShareViaWhatsApp = async () => {
    if (!user?.id) {
      toast.error('User ID not available');
      return;
    }

    try {
      const reportType = anonymousReport ? 'Anonymous' : 'Complete';
      const message = `📋 ${reportType} User Report Available\n\nUser: ${user.full_name || 'N/A'}\nRole: ${user.role}\nGenerated: ${new Date().toLocaleDateString()}\n\nReport contains ${anonymousReport ? 'care/professional details without personal information' : 'complete user information including assessment data'}.`;

      const { error } = await supabase.functions.invoke('send-nudge-whatsapp', {
        body: {
          userIds: [user.id],
          message: message,
          templateId: null
        }
      });

      if (error) throw error;
      toast.success('Report shared via WhatsApp');
    } catch (error) {
      console.error('Error sharing via WhatsApp:', error);
      toast.error('Failed to share via WhatsApp');
    }
  };

  const handleDeleteUser = async () => {
    if (!user?.id) {
      toast.error('User ID not available');
      return;
    }

    const userName = user.full_name || 'this user';
    const userRole = user.role || 'unknown';
    
    // Enhanced confirmation dialog with user details
    const confirmMessage = `Are you sure you want to permanently delete ${userName} (${userRole})?\n\nThis action cannot be undone and will remove all associated data.`;
    
    if (!confirm(confirmMessage)) {
      return;
    }

    setDeleteLoading(true);
    try {
      // Use the complete removal action; the legacy RPC removes only the profile.
      const { data, error } = await supabase.functions.invoke('admin-users', {
        body: { action: 'delete-user', user_id: user.id }
      });

      if (error) {
        if (error.context instanceof Response) {
          const details = await error.context.clone().json().catch(() => null);
          if (details?.error) throw new Error(details.error);
        }
        throw error;
      }

      // Handle response from the SQL function - cast data to any to access properties
      const result = data as any;
      if (result?.ok) {
        toast.success(`User ${userName} deleted successfully`);
        onClose(); // Close the modal
        onUserUpdate(); // Refresh the list
      } else {
        throw new Error(result?.error || 'Failed to delete user');
      }
    } catch (error: any) {
      console.error('Error deleting user:', error);
      
      // Handle specific error codes from the SQL function
      if (error.message?.includes('INSUFFICIENT_PERMISSIONS')) {
        toast.error('You do not have permission to delete users');
      } else if (error.message?.includes('SELF_DELETION_PREVENTED')) {
        toast.error('You cannot delete your own account');
      } else if (error.message?.includes('USER_NOT_FOUND')) {
        toast.error('User not found');
      } else {
        toast.error(`Failed to delete user: ${error.message}`);
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  if (!user) return null;

  const nudgeStep = async (step: any) => {
    const phone = (user.phone_number || '').replace(/\D/g, '');
    if (!phone) { toast.error('No phone number on this profile yet.'); return; }
    const first = (user.full_name || '').split(' ')[0] || 'there';
    const link = step?.link ? `${PRODUCTION_BASE_URL}${String(step.link).startsWith('/') ? '' : '/'}${step.link}` : PRODUCTION_BASE_URL;
    const msg = `Hi ${first}! It's the Tavara Team 💙 Your next step is: ${step?.title}. ${step?.description || ''}\n\nYou can do it here: ${link}\n\nReply here if you get stuck.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
    const { data: s } = await supabase.auth.getSession();
    if (s?.session?.user?.id) {
      await supabase.from('admin_communications').insert({ admin_id: s.session.user.id, target_user_id: user.id, message_type: 'whatsapp', template_id: `journey_step_${step?.id ?? ''}`, sent_at: new Date().toISOString(), delivery_status: 'sent' });
    }
  };

  // Safely access steps with comprehensive null checks
  const steps = Array.isArray(journeyProgress?.steps) ? journeyProgress.steps : [];
  const completionPercentage = journeyProgress?.completionPercentage || 0;
  const nextStep = journeyProgress?.nextStep || null;
  const isProgressLoading = journeyProgress?.loading || false;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {user.full_name || 'User Details'}
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="flex w-full flex-wrap h-auto justify-start">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="journey">Journey</TabsTrigger>
            {user.role === 'family' && (
              <TabsTrigger value="matching">Matching</TabsTrigger>
            )}
            {user.role === 'family' && (
              <TabsTrigger value="carelogs">Care Logs</TabsTrigger>
            )}
            {user.role === 'family' && <TabsTrigger value="layer">Support layer</TabsTrigger>}
            {user.role === 'professional' && <TabsTrigger value="screening">Screening</TabsTrigger>}
            {user.role === 'professional' && <TabsTrigger value="openprofile">Open profile</TabsTrigger>}
            {(user.role === 'professional' || user.role === 'family') && <TabsTrigger value="reels">Reels</TabsTrigger>}
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="nudge">Nudge</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-4">
            {user.role === 'family' && <SocialConsentToggle userId={user.id} />}
            {user.role === 'professional' && <SocialConsentToggle userId={user.id} kind="professional" />}
            {/* Basic Profile Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Profile Information</span>
                  <div className="flex items-center gap-2">
                    {user.role === 'family' && (() => {
                      const urgency = comprehensiveData?.profile?.care_urgency || (user as any).care_urgency;
                      if (!urgency) return null;
                      const urgencyConfig: Record<string, { className: string; label: string }> = {
                        immediate: { className: 'bg-red-100 text-red-800 border-red-200', label: '🚨 Immediate' },
                        within_week: { className: 'bg-amber-100 text-amber-800 border-amber-200', label: '📅 Within a week' },
                        within_month: { className: 'bg-blue-100 text-blue-800 border-blue-200', label: '🗓️ Within a month' },
                        flexible: { className: 'text-muted-foreground', label: '⏳ Flexible' },
                      };
                      const config = urgencyConfig[urgency];
                      return config ? <Badge className={config.className}>{config.label}</Badge> : null;
                    })()}
                    <Badge variant={user.role === 'admin' ? 'destructive' : user.role === 'professional' ? 'default' : 'secondary'}>
                      {user.role}
                    </Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{user.phone_number || 'No phone provided'}</span>
                    </div>
                    {user.address && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">{user.address}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">
                        Joined {new Date(user.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {user.last_login_at && (
                      <div className="flex items-center gap-2">
                        <Activity className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">
                          Last active {new Date(user.last_login_at).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Care Needs for Family Users */}
            {user.role === 'family' && careNeeds && (
              <Card>
                <CardHeader>
                  <CardTitle>Care Requirements</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">Care Recipient</h4>
                      <p className="text-sm text-gray-600">
                        {careNeeds.care_recipient_name || 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Primary Contact</h4>
                      <p className="text-sm text-gray-600">
                        {careNeeds.primary_contact_name || 'Not specified'}
                      </p>
                      {careNeeds.primary_contact_phone && (
                        <p className="text-sm text-gray-600">
                          {careNeeds.primary_contact_phone}
                        </p>
                      )}
                    </div>
                    {careNeeds.preferred_time_start && careNeeds.preferred_time_end && (
                      <div>
                        <h4 className="font-medium mb-2">Preferred Time</h4>
                        <p className="text-sm text-gray-600">
                          {careNeeds.preferred_time_start} - {careNeeds.preferred_time_end}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Readiness snapshot — pacing guidance, never a score */}
            {user.role === 'family' && (
              <FamilyReadinessSnapshot
                profileId={user.id}
                familyName={user.full_name || undefined}
              />
            )}



            {/* Matching Status for Professional and Family Users */}
            {(user.role === 'professional' || user.role === 'family') && (
              <MatchingStatusToggle
                userId={user.id}
                currentStatus={user.available_for_matching ?? true}
                userFullName={user.full_name || 'Unknown User'}
                onStatusChange={onUserUpdate}
              />
            )}

            {/* Manage Care Plans for Family Users */}
            {user.role === 'family' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Manage Care Plans
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {userCarePlans.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No care plans found for this family.</p>
                  ) : (
                    <div className="space-y-2">
                      {userCarePlans.map(plan => (
                        <div key={plan.id} className="flex items-center justify-between p-3 border rounded-md">
                          <div>
                            <p className="font-medium text-sm">{plan.title}</p>
                            <Badge variant="outline" className="mt-1">{plan.status || 'active'}</Badge>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              onClose();
                              navigate(`/family/care-management/${plan.id}`);
                            }}
                            className="gap-1"
                          >
                            <ExternalLink className="h-3 w-3" />
                            Manage
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Admin Actions */}
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="text-red-800 flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Admin Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <p className="text-sm text-red-700">
                    Danger Zone: These actions cannot be undone.
                  </p>
                  <Button
                    variant="destructive"
                    onClick={handleDeleteUser}
                    disabled={user.role === 'admin' || deleteLoading}
                    className="w-full"
                  >
                    {deleteLoading ? (
                      <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Deleting...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Trash2 className="h-4 w-4" />
                        Delete User Permanently
                      </div>
                    )}
                  </Button>
                  {user.role === 'admin' && (
                    <p className="text-xs text-gray-500">
                      Admin users cannot be deleted for security reasons.
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="journey" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Journey Progress</CardTitle>
              </CardHeader>
              <CardContent>
                {isProgressLoading ? (
                  <div className="text-center py-4">
                    <div className="text-sm text-gray-500">Loading progress...</div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Overall Progress */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getStatusIcon()}
                          <div>
                            <h3 className={`font-medium ${getStatusColor()}`}>
                              {getProgressLabel()}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {steps.filter(s => s?.completed).length} of {steps.length} steps completed
                            </p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-lg px-3 py-1">
                          {completionPercentage}%
                        </Badge>
                      </div>
                      <Progress value={completionPercentage} className="h-3" />
                    </div>

                    {/* Step Details with comprehensive null checks */}
                    {steps.length > 0 ? (
                      <div className="space-y-3">
                        <h4 className="font-medium text-gray-900">Journey Steps</h4>
                        <div className="space-y-2">
                          {steps.map((step, index) => {
                            // Safely access step properties with fallbacks
                            const stepId = step?.id || step?.step_number || index;
                            const stepTitle = step?.title || 'Untitled Step';
                            const stepDescription = step?.description || 'No description available';
                            const isCompleted = Boolean(step?.completed);
                            const isAccessible = step?.accessible !== false; // Default to true if not specified
                            const isOptional = Boolean(step?.optional || step?.is_optional);

                            return (
                              <div key={stepId} className="flex items-center gap-3 p-3 rounded-lg border">
                                <div className="flex-shrink-0">
                                  {isCompleted ? (
                                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                                  ) : isAccessible ? (
                                    <Circle className="h-5 w-5 text-blue-600" />
                                  ) : (
                                    <Circle className="h-5 w-5 text-gray-400" />
                                  )}
                                </div>
                                <div className="flex-1">
                                  <h5 className={`font-medium ${isCompleted ? 'text-green-800' : isAccessible ? 'text-gray-900' : 'text-gray-500'}`}>
                                    {stepTitle}
                                  </h5>
                                  <p className="text-sm text-gray-600">{stepDescription}</p>
                                  {isOptional && (
                                    <Badge variant="outline" className="mt-1 text-xs">Optional</Badge>
                                  )}
                                </div>
                                <div className="flex-shrink-0 flex flex-col sm:flex-row items-end sm:items-center gap-2">
                                  <Badge variant={isCompleted ? 'default' : isAccessible ? 'secondary' : 'outline'}>
                                    {isCompleted ? 'Complete' : isAccessible ? 'Available' : 'Locked'}
                                  </Badge>
                                  {user.role === 'professional' && step?.category === 'screening' && (
                                    <Button size="sm" variant="outline" onClick={() => setActiveTab('screening')}>
                                      {isCompleted ? 'View screening results' : 'Open screening'}
                                    </Button>
                                  )}
                                  {!isCompleted && isAccessible && (
                                    <Button size="sm" onClick={() => nudgeStep(step)}>Nudge</Button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p>No journey progress data available for this user.</p>
                      </div>
                    )}

                    {/* Next Step Recommendation with null checks */}
                    {nextStep && nextStep.title && (
                      <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="pt-4">
                          <div className="flex items-start gap-3">
                            <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
                            <div>
                              <h4 className="font-medium text-blue-900">Next Recommended Step</h4>
                              <p className="text-sm text-blue-800 mt-1">
                                {nextStep.title}
                              </p>
                              {nextStep.description && (
                                <p className="text-sm text-blue-700 mt-1">
                                  {nextStep.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {user.role === 'family' && (
            <TabsContent value="matching" className="space-y-4">
              <UserMatchingActions user={user} onUserUpdate={onUserUpdate} />
            </TabsContent>
          )}

          {user.role === 'family' && (
            <TabsContent value="carelogs" className="space-y-4">
              <AdminCareLogsTab userId={user.id} />
            </TabsContent>
          )}

          <TabsContent value="screening" className="space-y-4"><AdminScreeningTab userId={user.id} /></TabsContent>
          <TabsContent value="reels" className="space-y-4"><AdminReelsTab userId={user.id} /></TabsContent>
          <TabsContent value="layer" className="space-y-4"><AdminFamilyLayerTab userId={user.id} /></TabsContent>
          <TabsContent value="openprofile" className="space-y-4"><AdminOpenProfileTab userId={user.id} /></TabsContent>
          <TabsContent value="reports" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  User Report Generator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {dataLoading ? (
                  <div className="text-center py-4">
                    <div className="text-sm text-gray-500">Loading comprehensive user data...</div>
                  </div>
                ) : comprehensiveData ? (
                  <>
                    {/* Report Summary */}
                    <div className={`grid grid-cols-1 ${comprehensiveData.profile.role === 'family' ? 'md:grid-cols-4' : 'md:grid-cols-3'} gap-4`}>
                      <Card className="p-4">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className={`h-4 w-4 ${comprehensiveData.registrationComplete ? 'text-green-600' : 'text-gray-400'}`} />
                          <span className="text-sm font-medium">Registration</span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          {comprehensiveData.registrationComplete ? 'Complete' : 'Incomplete'}
                        </p>
                      </Card>
                      
                      <Card className="p-4">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className={`h-4 w-4 ${comprehensiveData.assessmentComplete ? 'text-green-600' : 'text-gray-400'}`} />
                          <span className="text-sm font-medium">Assessment</span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          {comprehensiveData.assessmentComplete ? 'Complete' : 'Incomplete'}
                        </p>
                      </Card>

                      {comprehensiveData.profile.role === 'family' && (
                        <Card className="p-4">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className={`h-4 w-4 ${comprehensiveData.legacyStoryComplete ? 'text-green-600' : 'text-gray-400'}`} />
                            <span className="text-sm font-medium">Legacy Story</span>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">
                            {comprehensiveData.legacyStoryComplete ? 'Complete' : 'Not Started'}
                          </p>
                        </Card>
                      )}
                      
                      <Card className="p-4">
                        <div className="flex items-center gap-2">
                          <Activity className="h-4 w-4 text-blue-600" />
                          <span className="text-sm font-medium">Chat History</span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          {comprehensiveData.chatbotResponses.length} responses
                        </p>
                      </Card>
                    </div>

                    {/* Comprehensive Data Display */}
                    <div className="space-y-4">
                      <h4 className="font-medium text-gray-900">Available Data</h4>
                      
                      {/* Basic Profile */}
                      <Card className="p-4">
                        <h5 className="font-medium mb-2">Profile Information</h5>
                        <div className="grid grid-cols-1 gap-2 text-sm">
                          <div><strong>Full Name:</strong> {comprehensiveData.profile.full_name || 'Not provided'}</div>
                          <div><strong>Role:</strong> {comprehensiveData.profile.role}</div>
                          <div><strong>Phone:</strong> {comprehensiveData.profile.phone_number || 'Not provided'}</div>
                          <div><strong>Address:</strong> {comprehensiveData.profile.address || 'Not provided'}</div>
                          <div><strong>Preferred Contact Method:</strong> {comprehensiveData.profile.preferred_contact_method || 'Not specified'}</div>
                          <div><strong>Care Hours:</strong> {formatCareSchedule(comprehensiveData.profile.care_schedule)}</div>
                          {comprehensiveData.profile.role === 'family' && (
                            <>
                              <div><strong>Care Recipient:</strong> {comprehensiveData.profile.care_recipient_name || 'Not provided'}</div>
                              <div><strong>Relationship:</strong> {comprehensiveData.profile.relationship || 'Not provided'}</div>
                              <div><strong>Care Urgency:</strong> {
                                comprehensiveData.profile.care_urgency 
                                  ? {
                                      immediate: '🔴 Immediate',
                                      within_week: '🟠 Within a Week',
                                      within_month: '🔵 Within a Month',
                                      planning_ahead: '⚪ Planning Ahead',
                                      flexible: '⚪ Flexible'
                                    }[comprehensiveData.profile.care_urgency as string] || comprehensiveData.profile.care_urgency
                                  : 'Not specified'
                              }</div>
                            </>
                          )}
                          {comprehensiveData.profile.role === 'professional' && (
                            <>
                              <div><strong>Experience:</strong> {comprehensiveData.profile.years_of_experience || 'Not provided'} years</div>
                              <div><strong>Available for Matching:</strong> {comprehensiveData.profile.available_for_matching ? 'Yes' : 'No'}</div>
                            </>
                          )}
                          {comprehensiveData.profile.matching_requirements && (
                            <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded">
                              <strong>⚠️ Matching Requirements / Deal Breakers:</strong>
                              <pre className="whitespace-pre-wrap text-sm mt-1 font-sans">{comprehensiveData.profile.matching_requirements}</pre>
                            </div>
                          )}
                        </div>
                      </Card>

                      {/* Family Profile Details */}
                      {comprehensiveData.profile.role === 'family' && (
                        <Card className="p-4">
                          <h5 className="font-medium mb-2">Family Profile Details</h5>
                          <div className="text-sm space-y-1">
                            <div><strong>Care Types:</strong> {formatArray(comprehensiveData.profile.care_types)}</div>
                            <div><strong>Special Needs:</strong> {formatArray(comprehensiveData.profile.special_needs)}</div>
                            <div><strong>Budget Preferences:</strong> {comprehensiveData.profile.budget_preferences || 'Not specified'}</div>
                            <div><strong>Caregiver Type:</strong> {comprehensiveData.profile.caregiver_type || 'Not specified'}</div>
                            <div><strong>Caregiver Preferences:</strong> {comprehensiveData.profile.caregiver_preferences || 'Not specified'}</div>
                            <div><strong>Custom Care Schedule:</strong> {comprehensiveData.profile.custom_schedule || 'Not specified'}</div>
                            <div><strong>Additional Notes:</strong> {comprehensiveData.profile.additional_notes || 'None provided'}</div>
                          </div>
                        </Card>
                      )}

                      {/* Family Medications Summary */}
                      {comprehensiveData.profile.role === 'family' && (
                        <Card className="p-4">
                          <h5 className="font-medium mb-2 flex items-center gap-2">
                            <Pill className="h-4 w-4" />
                            Medications ({userMedications.length})
                          </h5>
                          {userMedications.length > 0 ? (
                            <div className="text-sm space-y-1">
                              {userMedications.map(med => (
                                <div key={med.id} className="flex items-center gap-2">
                                  <span className="text-primary">•</span>
                                  <span className="font-medium">{med.name}</span>
                                  {med.dosage && <span className="text-muted-foreground">— {med.dosage}</span>}
                                  {med.medication_type && <Badge variant="outline" className="text-xs ml-1">{med.medication_type}</Badge>}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground">No medications on file</p>
                          )}
                        </Card>
                      )}

                      {/* Professional Capabilities & Services */}
                      {comprehensiveData.profile.role === 'professional' && (
                        <Card className="p-4">
                          <h5 className="font-medium mb-2">Professional Capabilities & Services</h5>
                          <div className="text-sm space-y-1">
                            <div><strong>Bio:</strong> {comprehensiveData.profile.bio || 'Not provided'}</div>
                            <div><strong>Certifications:</strong> {formatArray(comprehensiveData.profile.certifications)}</div>
                            <div><strong>Specializations:</strong> {formatArray(comprehensiveData.profile.specializations)}</div>
                            <div><strong>Languages:</strong> {formatArray(comprehensiveData.profile.languages)}</div>
                            <div><strong>Care Services:</strong> {formatArray(comprehensiveData.profile.care_services)}</div>
                            <div><strong>Care Types:</strong> {formatArray(comprehensiveData.profile.care_types)}</div>
                            <div><strong>Caregiving Areas:</strong> {formatArray(comprehensiveData.profile.caregiving_areas)}</div>
                            <div><strong>Professional Type:</strong> {comprehensiveData.profile.professional_type || 'Not specified'}</div>
                            <div><strong>Caregiver Type:</strong> {comprehensiveData.profile.caregiver_type || 'Not specified'}</div>
                            <div><strong>Housekeeping Available:</strong> {formatBoolean(comprehensiveData.profile.housekeeping_available)}</div>
                            <div><strong>Transportation Available:</strong> {formatBoolean(comprehensiveData.profile.transportation_available)}</div>
                            <div><strong>Meal Preparation Available:</strong> {formatBoolean(comprehensiveData.profile.meal_preparation_available)}</div>
                            <div><strong>Personal Care Available:</strong> {formatBoolean(comprehensiveData.profile.personal_care_available)}</div>
                            <div><strong>Companionship Available:</strong> {formatBoolean(comprehensiveData.profile.companionship_available)}</div>
                            <div><strong>Work Locations:</strong> {formatArray(comprehensiveData.profile.work_locations)}</div>
                            <div><strong>Video Available:</strong> {formatBoolean(comprehensiveData.profile.video_available)}</div>
                            <div><strong>Expected Hourly Rate:</strong> {comprehensiveData.profile.expected_hourly_rate ? `$${comprehensiveData.profile.expected_hourly_rate}` : 'Not specified'}</div>
                          </div>
                        </Card>
                      )}

                      {/* Administrative Status */}
                      <Card className="p-4">
                        <h5 className="font-medium mb-2">Administrative Status</h5>
                        <div className="text-sm space-y-1">
                          <div><strong>Visit Payment Status:</strong> {comprehensiveData.profile.visit_payment_status || 'Not specified'}</div>
                          <div><strong>Visit Type Preference:</strong> {comprehensiveData.profile.visit_type_preference || 'Not specified'}</div>
                          <div><strong>Ready for Admin Scheduling:</strong> {formatBoolean(comprehensiveData.profile.ready_for_admin_scheduling)}</div>
                          <div><strong>Background Check Completed:</strong> {formatBoolean(comprehensiveData.profile.background_check_completed)}</div>
                          <div><strong>Visit Payment Reference:</strong> {comprehensiveData.profile.visit_payment_reference || 'Not specified'}</div>
                          {comprehensiveData.profile.admin_visit_scheduled_date && (
                            <div><strong>Admin Visit Scheduled:</strong> {new Date(comprehensiveData.profile.admin_visit_scheduled_date).toLocaleDateString()}</div>
                          )}
                          {comprehensiveData.profile.admin_visit_completed_date && (
                            <div><strong>Admin Visit Completed:</strong> {new Date(comprehensiveData.profile.admin_visit_completed_date).toLocaleDateString()}</div>
                          )}
                        </div>
                      </Card>

                      {/* Legacy Story / Care Recipient Profile (Family only) */}
                      {comprehensiveData.profile.role === 'family' && comprehensiveData.careRecipient && (
                        <Card className="p-4">
                          <h5 className="font-medium mb-2">📖 Legacy Story / Care Recipient Profile</h5>
                          <div className="text-sm space-y-2">
                            <div><strong>Full Name:</strong> {comprehensiveData.careRecipient.full_name || 'Not provided'}</div>
                            <div><strong>Birth Year:</strong> {comprehensiveData.careRecipient.birth_year || 'Not provided'}</div>
                            <div><strong>Personality:</strong> {formatArray(comprehensiveData.careRecipient.personality_traits)}</div>
                            <div><strong>Hobbies & Interests:</strong> {formatArray(comprehensiveData.careRecipient.hobbies_interests)}</div>
                            <div><strong>Career Fields:</strong> {formatArray(comprehensiveData.careRecipient.career_fields)}</div>
                            <div><strong>Challenges:</strong> {formatArray(comprehensiveData.careRecipient.challenges)}</div>
                            <div><strong>Cultural Preferences:</strong> {comprehensiveData.careRecipient.cultural_preferences || 'Not specified'}</div>

                            {/* Legacy Story Narrative Fields */}
                            {comprehensiveData.careRecipient.life_story && (
                              <div className="mt-3 p-3 bg-muted/50 rounded-md border">
                                <strong>📝 Life Story:</strong>
                                <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{comprehensiveData.careRecipient.life_story}</p>
                              </div>
                            )}
                            {comprehensiveData.careRecipient.joyful_things && (
                              <div><strong>😊 Things That Bring Joy:</strong> {comprehensiveData.careRecipient.joyful_things}</div>
                            )}
                            {comprehensiveData.careRecipient.unique_facts && (
                              <div><strong>⭐ Unique Facts:</strong> {comprehensiveData.careRecipient.unique_facts}</div>
                            )}
                            {comprehensiveData.careRecipient.daily_routines && (
                              <div><strong>🕐 Daily Routines:</strong> {comprehensiveData.careRecipient.daily_routines}</div>
                            )}
                            {comprehensiveData.careRecipient.family_social_info && (
                              <div><strong>👨‍👩‍👧 Family & Social Life:</strong> {comprehensiveData.careRecipient.family_social_info}</div>
                            )}
                            {comprehensiveData.careRecipient.notable_events && (
                              <div><strong>📌 Notable Events:</strong> {comprehensiveData.careRecipient.notable_events}</div>
                            )}
                            {comprehensiveData.careRecipient.sensitivities && (
                              <div><strong>⚠️ Sensitivities:</strong> {comprehensiveData.careRecipient.sensitivities}</div>
                            )}
                            {comprehensiveData.careRecipient.specific_requests && (
                              <div><strong>📋 Specific Requests:</strong> {comprehensiveData.careRecipient.specific_requests}</div>
                            )}
                            {comprehensiveData.careRecipient.caregiver_personality && (
                              <div><strong>🤝 Preferred Caregiver Personality:</strong> {formatArray(comprehensiveData.careRecipient.caregiver_personality)}</div>
                            )}
                          </div>
                        </Card>
                      )}
                    </div>

                    {/* Report Options */}
                    <div className="border-t pt-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          <span className="text-sm font-medium">Anonymous Report</span>
                        </div>
                        <Switch
                          checked={anonymousReport}
                          onCheckedChange={setAnonymousReport}
                          aria-label="Generate anonymous report"
                        />
                      </div>
                      
                      <p className="text-xs text-gray-600 mb-4">
                        {anonymousReport 
                          ? 'Personal details (name, phone, address) will be removed from the report'
                          : 'Complete report with all personal and assessment information'
                        }
                      </p>

                      {/* Action Buttons */}
                      <div className="flex gap-2">
                        <Button 
                          onClick={handleGenerateReport}
                          disabled={reportLoading}
                          className="flex items-center gap-2"
                        >
                          <Download className="h-4 w-4" />
                          {reportLoading ? 'Generating...' : 'Download PDF'}
                        </Button>
                        
                        <Button 
                          variant="outline"
                          onClick={handleShareViaWhatsApp}
                          className="flex items-center gap-2"
                        >
                          <Share className="h-4 w-4" />
                          Share via WhatsApp
                        </Button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>No comprehensive data available for this user.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="nudge" className="space-y-4">
            <UserNudgeTab
              user={{
                id: user.id,
                full_name: user.full_name || '',
                role: user.role || 'family',
                phone_number: user.phone_number,
                email: user.email ?? null,
              }}
              journeyProgress={{
                completionPercentage: journeyProgress.completionPercentage || 0,
                currentStep: journeyProgress.steps?.filter((s: any) => s.completed).length + 1 || 1,
                steps: journeyProgress.steps || [],
              }}
              comprehensiveData={comprehensiveData}
            />
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            {user.role === 'professional' && (
              <ProfessionalActivityTab
                professionalId={user.id}
                professionalName={user.full_name}
              />
            )}
            <UserActivityPanel userId={user.id} userFullName={user.full_name} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};
