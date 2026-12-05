import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/lib/supabase";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Search, Calendar, ArrowUpRight, Clock, Activity, Plus } from "lucide-react";
const EVENT_LABELS: Record<string, string> = {
  chat_with_family_click: "Tapped Chat with Family",
  match_chat_opened: "Chat opened: WhatsApp launched with the match",
  match_chat_locked: "Chat blocked: saw the locked screen",
  match_chat_no_number: "Chat not possible: match has no WhatsApp number",
  family_matches_view: "Viewed family matches",
};
import { useAuth } from "@/components/providers/AuthProvider";
import { JourneyVisualSummary } from "@/components/admin/JourneyVisualSummary";
import { FamilyJourneyProgressPanel } from "@/components/admin/FamilyJourneyProgressPanel";
import { ActiveCaregiverMatchesPanel } from "@/components/admin/ActiveCaregiverMatchesPanel";
import { JourneyCommandCenter } from "@/components/admin/JourneyCommandCenter";
import { JourneyUserPicker } from "@/components/admin/JourneyUserPicker";

const UserJourneyPage = () => {
  const [userIdInput, setUserId] = useState<string>("");
  const userId = userIdInput;
  const [journeyData, setJourneyData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [lookedUpProfile, setLookedUpProfile] = useState<{ full_name: string | null; role: string | null; avatar_url: string | null } | null>(null);
  const { user } = useAuth();
  
  const breadcrumbItems = [
    {
      label: "Admin",
      path: "/dashboard/admin",
    },
    {
      label: "User Journey",
      path: "/admin/user-journey",
    },
  ];

  // Check if current user is an admin
  useEffect(() => {
    const checkAdminRole = async () => {
      if (user?.id) {
        try {
          const { data: profile } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', user.id)
            .maybeSingle();
          
          setUserRole(profile?.role || null);
          
          // Auto-fill with current user ID if admin for testing
          if (profile?.role === 'admin') {
            setUserId(user.id);
          }
        } catch (error) {
          console.error('Error checking user role:', error);
          setUserRole(null);
        }
      }
      setLoading(false);
    };

    checkAdminRole();
  }, [user?.id]);

  const [resolvedId, setResolvedId] = useState<string | null>(null);

  const fetchUserJourneyData = async (idArg?: string) => {
    const userId = (idArg ?? userIdInput).trim();
    if (!userId) {
      toast.error("Please enter a user ID");
      return;
    }

    setIsLoading(true);
    setLookedUpProfile(null);
    try {
      // Fetch journey data and profile in parallel
      const [journeyResult, profileResult] = await Promise.all([
        supabase
          .from("cta_engagement_tracking")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false }),
        supabase
          .from("profiles")
          .select("full_name, role, avatar_url")
          .eq("id", userId)
          .maybeSingle(),
      ]);

      if (journeyResult.error) throw journeyResult.error;

      setJourneyData(journeyResult.data || []);
      setLookedUpProfile(profileResult.data || null);
      setResolvedId(userId);

      if (journeyResult.data?.length === 0) {
        toast.info("No journey data found for this user");
      }
    } catch (error: any) {
      console.error("Error fetching user journey data:", error);
      toast.error(`Error fetching data: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Add a test record function for debugging
  const addTestRecord = async () => {
    if (!userId.trim()) {
      toast.error("Please enter a user ID first");
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("cta_engagement_tracking")
        .insert({
          user_id: userId,
          action_type: "test_journey_event",
          session_id: "test-session-id",
          additional_data: {
            path: "/admin/user-journey",
            journey_stage: "testing",
            test_record: true,
            timestamp: new Date().toISOString()
          }
        });

      if (error) {
        throw error;
      }

      toast.success("Test record added successfully");
      // Refetch the data to show the new record
      fetchUserJourneyData();
      
    } catch (error: any) {
      console.error("Error adding test record:", error);
      toast.error(`Error adding test record: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Only show admin content if user is actually an admin
  if (userRole !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access user journey analytics.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-hud-bg text-hud-text bg-[radial-gradient(ellipse_at_top,hsl(var(--hud-cyan)/0.08),transparent_60%)]">
      <div className="container px-4 py-8">
        <DashboardHeader breadcrumbItems={breadcrumbItems} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <h1 className="font-mono text-3xl font-bold tracking-tight text-hud-cyan">USER JOURNEY // COMMAND CENTER</h1>
          <p className="font-mono text-sm text-hud-dim mt-2">
            Track and analyze user journey across the platform.
          </p>
        </motion.div>

        <Card className="mb-8 border-hud-line bg-hud-panel text-hud-text">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-hud-cyan">User Lookup</CardTitle>
          </CardHeader>
          <CardContent>
            <JourneyUserPicker
              selectedId={resolvedId}
              onPick={(u) => { setUserId(u.id); fetchUserJourneyData(u.id); }}
            />
            {lookedUpProfile && resolvedId && (
              <p className="mt-3 font-mono text-xs text-hud-dim">
                Showing: <span className="text-hud-cyan">{lookedUpProfile.full_name || "Unnamed account"}</span> ({lookedUpProfile.role})
              </p>
            )}
            <details className="mt-4">
              <summary className="cursor-pointer font-mono text-xs text-hud-dim">Look up by exact ID instead</summary>
            <div className="mt-3 flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Enter User ID"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="w-full border-hud-line bg-hud-bg font-mono text-hud-text"
                />
              </div>
              <Button 
                onClick={() => fetchUserJourneyData()} 
                disabled={isLoading}
                className="flex items-center gap-2"
              >
                {isLoading ? (
                  <span className="animate-spin">⏳</span>
                ) : (
                  <Search className="h-4 w-4" />
                )}
                Look Up User
              </Button>
              
              {/* Debug button for adding a test record */}
              <Button 
                onClick={addTestRecord} 
                disabled={isLoading}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Test Record
              </Button>
            </div>
            </details>
          </CardContent>
        </Card>

        {resolvedId && lookedUpProfile?.role === 'family' && (
          <>
            <FamilyJourneyProgressPanel userId={resolvedId} />
            <ActiveCaregiverMatchesPanel userId={resolvedId} />
          </>
        )}

        {resolvedId && journeyData.length > 0 && (
          <>
            <JourneyVisualSummary journeyData={journeyData} userProfile={lookedUpProfile} userId={resolvedId} />

            <JourneyCommandCenter events={journeyData} labels={EVENT_LABELS} />
          </>
        )}

        {journeyData.length === 0 && !isLoading && resolvedId && (
          <div className="text-center py-12">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-600">No Journey Data Found</h3>
            <p className="text-gray-500 mt-2">
              There is no tracking data available for this user ID.
            </p>
          </div>
        )}

        <Card className="mt-8 border-hud-line bg-hud-panel text-hud-dim">
          <CardHeader>
            <CardTitle className="font-mono text-sm uppercase tracking-widest text-hud-cyan">Implementation Guide</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose prose-invert max-w-none text-sm">
              <p>
                To track user journeys across your application, you can use the <code>UserJourneyTracker</code> component.
                Here's how to implement it:
              </p>
              <pre className="bg-hud-bg text-hud-green p-4 rounded text-sm overflow-x-auto">
{`<UserJourneyTracker 
  journeyStage="feature_discovery" 
  additionalData={{ feature: "caregiver_matching" }}
/>`}
              </pre>
              <p className="mt-4">
                Common journey stages include:
              </p>
              <ul className="list-disc pl-5">
                <li>first_visit</li>
                <li>authentication</li>
                <li>profile_creation</li>
                <li>feature_discovery</li>
                <li>subscription_consideration</li>
                <li>active_usage</li>
              </ul>
              
              <p className="mt-4 text-amber-600">
                <strong>Troubleshooting:</strong> If you're not seeing journey data for a user, ensure that:
              </p>
              <ul className="list-disc pl-5 text-amber-700">
                <li>The user has visited pages with <code>UserJourneyTracker</code> components</li>
                <li>The user was authenticated during those visits</li>
                <li>The correct user ID is being used for lookup</li>
                <li>There are no RLS policy restrictions preventing data access</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UserJourneyPage;
