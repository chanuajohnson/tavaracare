
import { Navigate, Routes, Route } from "react-router-dom";
import { PUBLIC_ROUTE_ALIASES } from "@/utils/publicRoutes";
import { useAuth } from "@/components/providers/AuthProvider";
import { RouteErrorBoundary } from "@/components/common/RouteErrorBoundary";
import Index from "@/pages/Index";
import AuthPage from "@/pages/auth/AuthPage";
import ResetPassword from "@/pages/auth/ResetPassword";
import ResetPasswordConfirm from "@/pages/auth/reset-password/ResetPasswordConfirm";
import FamilyDashboardPage from "@/pages/dashboard/family";
import ProfessionalDashboard from "@/pages/dashboards/ProfessionalDashboard";
import CommunityDashboard from "@/pages/dashboards/CommunityDashboard";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminVisitSchedulePage from "@/pages/admin/AdminVisitSchedulePage";
import HeroVideoManagementPage from "@/pages/admin/HeroVideoManagementPage";
import UserJourneyPage from "@/pages/admin/UserJourneyPage";
import FeedbackManagementPage from "@/pages/admin/FeedbackManagementPage";
import WhatsAppNudgePage from "@/pages/admin/WhatsAppNudgePage";
import PlatformAnalyticsPage from "@/pages/admin/PlatformAnalyticsPage";
import ShiftManagementPage from "@/pages/admin/ShiftManagementPage";
import ProfessionalScreeningPage from "@/pages/admin/ProfessionalScreeningPage";
import AdminOnboardingChecklistPage from "@/pages/admin/AdminOnboardingChecklistPage";
import UnitEconomicsPage from "@/pages/admin/UnitEconomicsPage";
import LifecycleCostPage from "@/pages/admin/LifecycleCostPage";
import AdminPricingCatalogPage from "@/pages/admin/AdminPricingCatalogPage";
import AdminBlogPage from "@/pages/admin/AdminBlogPage";
import AdminBlogEditorPage from "@/pages/admin/AdminBlogEditorPage";
import BlogAnalyticsPage from "@/pages/admin/BlogAnalyticsPage";
import BlogAnalyticsLeaderboardPage from "@/pages/admin/BlogAnalyticsLeaderboardPage";
import AdminLanguageGuardrailsPage from "@/pages/admin/AdminLanguageGuardrailsPage";
import MobileScreeningPage from "@/pages/screening/MobileScreeningPage";
import FeaturesPage from "@/pages/features/FeaturesPage";
import AboutPage from "@/pages/about/AboutPage";
import FAQPage from "@/pages/support/FAQPage";
import PrivacyPolicyPage from "@/pages/legal/PrivacyPolicyPage";
import ErrandsPage from "@/pages/errands/ErrandsPage";
import PortOfSpainPage from "@/pages/locations/PortOfSpainPage";
import SanFernandoPage from "@/pages/locations/SanFernandoPage";
import ArimaPage from "@/pages/locations/ArimaPage";
import TobagoPage from "@/pages/locations/TobagoPage";
import DiamondValePage from "@/pages/locations/DiamondValePage";
import ElderCarePage from "@/pages/services/ElderCarePage";
import DementiaCarePage from "@/pages/services/DementiaCarePage";
import PostSurgeryCarePage from "@/pages/services/PostSurgeryCarePage";
import LiveInCarePage from "@/pages/services/LiveInCarePage";
import NotFound from "@/pages/NotFound";
import SupabaseDebugPage from "@/pages/debug/SupabaseDebugPage";

// Registration Components
import FamilyRegistration from "@/pages/registration/FamilyRegistration";
import ProfessionalRegistration from "@/pages/registration/ProfessionalRegistration";
import CommunityRegistration from "@/pages/registration/CommunityRegistration";

// Professional Pages
import ProfessionalFeaturesOverview from "@/pages/professional/ProfessionalFeaturesOverview";
import ProfessionalProfileHub from "@/pages/professional/ProfessionalProfileHub";
import ProfessionalSchedulePage from "@/pages/professional/ProfessionalSchedulePage";
import ProfessionalAssignmentPage from "@/pages/professional/ProfessionalAssignmentPage";
import TrainingResourcesPage from "@/pages/professional/TrainingResourcesPage";
import ModuleViewerPage from "@/pages/professional/ModuleViewerPage";
import MessageBoardPage from "@/pages/professional/MessageBoardPage";
import ProfessionalScreeningLandingPage from "@/pages/professional/ProfessionalScreeningLandingPage";
import ProfessionalOnboardingChecklistPage from "@/pages/professional/ProfessionalOnboardingChecklistPage";

// Family Pages
import FamilyFeaturesOverview from "@/pages/family/FamilyFeaturesOverview";
import FamilyMatchingPage from "@/pages/family/FamilyMatchingPage";
import FamilyStoryPage from "@/pages/family/FamilyStoryPage";
import CareNeedsAssessmentPage from "@/pages/family/CareNeedsAssessmentPage";
import MealManagementPage from "@/pages/family/MealManagementPage";
import MedicationManagementPage from "@/pages/family/MedicationManagementPage";
import CareManagementPage from "@/pages/family/care-management/CareManagementPage";
import CarePlanDetailPage from "@/pages/family/care-management/CarePlanDetailPage";
import CreateCarePlanPage from "@/pages/family/care-management/CreateCarePlanPage";
import CareJourneyProgressPage from "@/pages/family/CareJourneyProgressPage";
import FamilyOnboardingChecklistPage from "@/pages/family/FamilyOnboardingChecklistPage";
import FamilyCareCostsPage from "@/pages/family/FamilyCareCostsPage";
import CareLogUpgradePage from "@/pages/family/CareLogUpgradePage";
import FamilyReadinessQuizPage from "@/pages/family/FamilyReadinessQuizPage";

// Profile Pages
import ProfileEditPage from "@/pages/profile/ProfileEditPage";

// Community Pages
import CommunityFeaturesOverview from "@/pages/community/CommunityFeaturesOverview";

// Caregiver Pages
import CaregiverMatchingPage from "@/pages/caregiver/CaregiverMatchingPage";
import CaregiverHealthPage from "@/pages/caregiver/CaregiverHealthPage";

// Subscription Pages
import SubscriptionPage from "@/pages/subscription/SubscriptionPage";
import SubscriptionFeaturesPage from "@/pages/subscription/SubscriptionFeaturesPage";

// Legacy Pages
import LegacyStoriesPage from "@/pages/legacy/LegacyStoriesPage";

// TAV Core Pages
import TavDemo from "@/pages/TavDemo";
import TavDashboard from "@/pages/TavDashboard";
import ImplementationGuide from "@/pages/ImplementationGuide";

// Public Pages
import OnboardingGuidePage from "@/pages/public/OnboardingGuidePage";

// Blog Pages
import BlogIndexPage from "@/pages/blog/BlogIndexPage";
import BlogPostPage from "@/pages/blog/BlogPostPage";

// Demo Pages
import DemoFamilyRegistration from "@/pages/demo/DemoFamilyRegistration";
import DemoCareAssessment from "@/pages/demo/DemoCareAssessment";
import DemoFamilyStory from "@/pages/demo/DemoFamilyStory";

// Marketing Pages
import MarketingKit from "@/pages/marketing/MarketingKit";
import GenerateMarketingAssets from "@/pages/admin/GenerateMarketingAssets";
import VideoStudioPage from "@/pages/admin/VideoStudioPage";
import ReelStudioPage from "@/pages/admin/ReelStudioPage";
import CareCoverageMapPage from "@/pages/admin/CareCoverageMapPage";
import FlyerLocations from "@/pages/admin/FlyerLocations";
import UrgentCaregiversPage from "@/pages/UrgentCaregiversPage";
import UrgentFamiliesPage from "@/pages/UrgentFamiliesPage";
import TestimonialManagementPage from "@/pages/admin/TestimonialManagementPage";
import CampaignLinksPage from "@/pages/admin/CampaignLinksPage";
import AdminFamilyCarePlansPage from "@/pages/admin/AdminFamilyCarePlansPage";
import JoinAsCaregiver from "@/pages/JoinAsCaregiver";
import JoinAsFamily from "@/pages/JoinAsFamily";

export const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <RouteErrorBoundary>
      <Routes>
      {/* Public Routes */}
      {/* Additive short links for shared material. Existing destinations stay unchanged. */}
      {PUBLIC_ROUTE_ALIASES.map(({ path, target }) => (
        <Route key={path} path={path} element={<Navigate to={target} replace />} />
      ))}
      <Route path="/" element={<Index />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/auth/reset-password" element={<ResetPassword />} />
      <Route path="/auth/reset-password/confirm" element={<ResetPasswordConfirm />} />
      <Route path="/features" element={<FeaturesPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/errands" element={<ErrandsPage />} />
      <Route path="/faq" element={<FAQPage />} />
      <Route path="/support/faq" element={<FAQPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/urgent-caregivers" element={<UrgentCaregiversPage />} />
      <Route path="/urgent-families" element={<UrgentFamiliesPage />} />
      <Route path="/join-as-caregiver" element={<JoinAsCaregiver />} />
      <Route path="/join-as-family" element={<JoinAsFamily />} />
      <Route path="/onboarding-guide" element={<OnboardingGuidePage />} />
      <Route path="/blog" element={<BlogIndexPage />} />
      <Route path="/blog/:slug" element={<BlogPostPage />} />

      {/* SEO Landing Pages — Locations (canonical under /care/*) */}
      <Route path="/care/port-of-spain" element={<PortOfSpainPage />} />
      <Route path="/care/san-fernando" element={<SanFernandoPage />} />
      <Route path="/care/arima" element={<ArimaPage />} />
      <Route path="/care/tobago" element={<TobagoPage />} />
      <Route path="/care/diamond-vale" element={<DiamondValePage />} />
      {/* Aliases under /locations/* so guessed URLs resolve */}
      <Route path="/locations/port-of-spain" element={<PortOfSpainPage />} />
      <Route path="/locations/san-fernando" element={<SanFernandoPage />} />
      <Route path="/locations/arima" element={<ArimaPage />} />
      <Route path="/locations/tobago" element={<TobagoPage />} />
      <Route path="/locations/diamond-vale" element={<DiamondValePage />} />

      {/* SEO Landing Pages — Services */}
      <Route path="/services/elder-care" element={<ElderCarePage />} />
      <Route path="/services/dementia-care" element={<DementiaCarePage />} />
      <Route path="/services/post-surgery-care" element={<PostSurgeryCarePage />} />
      <Route path="/services/live-in-care" element={<LiveInCarePage />} />

      {/* Registration Routes */}
      <Route path="/registration/family" element={<FamilyRegistration />} />
      <Route path="/registration/professional" element={<ProfessionalRegistration />} />
      <Route path="/registration/community" element={<CommunityRegistration />} />
      
      {/* Dashboard Routes */}
      <Route path="/dashboard/family" element={<FamilyDashboardPage />} />
      <Route path="/dashboard/professional" element={<ProfessionalDashboard />} />
      <Route path="/dashboard/community" element={<CommunityDashboard />} />
      <Route path="/dashboard/admin" element={<AdminDashboard />} />
      
      {/* Profile Routes */}
      <Route path="/profile/edit" element={<ProfileEditPage />} />
      
      {/* Professional Routes */}
      <Route path="/professional" element={<ProfessionalFeaturesOverview />} />
      <Route path="/professional/profile" element={<ProfessionalProfileHub />} />
      <Route path="/professional/schedule" element={<ProfessionalSchedulePage />} />
      <Route path="/professional/assignment/:assignmentId" element={<ProfessionalAssignmentPage />} />
      <Route path="/professional/training" element={<TrainingResourcesPage />} />
      <Route path="/professional/training/module/:moduleId" element={<ModuleViewerPage />} />
      <Route path="/professional/message-board" element={<MessageBoardPage />} />
      <Route path="/professional/screening" element={<ProfessionalScreeningLandingPage />} />
      <Route path="/professional/onboarding-checklist" element={<ProfessionalOnboardingChecklistPage />} />
      
      {/* Family Routes */}
      <Route path="/family" element={<FamilyFeaturesOverview />} />
      <Route path="/family/matching" element={<FamilyMatchingPage />} />
      <Route path="/family/story" element={<FamilyStoryPage />} />
      <Route path="/family/care-assessment" element={<CareNeedsAssessmentPage />} />
      <Route path="/family/meal-management" element={<MealManagementPage />} />
      <Route path="/family/medication-management" element={<MedicationManagementPage />} />
      <Route path="/family/care-management" element={<CareManagementPage />} />
      <Route path="/family/care-management/:id" element={<CarePlanDetailPage />} />
      <Route path="/family/care-management/:carePlanId/medications" element={<MedicationManagementPage />} />
      <Route path="/family/care-management/:carePlanId/meals" element={<MealManagementPage />} />
      <Route path="/family/care-management/create" element={<CreateCarePlanPage />} />
      <Route path="/family/care-management/create/:id" element={<CreateCarePlanPage />} />
      <Route path="/family/care-journey-progress" element={<CareJourneyProgressPage />} />
      <Route path="/family/onboarding-checklist" element={<FamilyOnboardingChecklistPage />} />
      <Route path="/family/care-costs" element={<FamilyCareCostsPage />} />
      <Route path="/family/upgrade/care-log-access" element={<CareLogUpgradePage />} />
      <Route path="/family/readiness-quiz" element={<FamilyReadinessQuizPage />} />
      
      {/* Community Routes */}
      <Route path="/community" element={<CommunityFeaturesOverview />} />
      
      {/* Caregiver Routes */}
      <Route path="/caregiver/matching" element={<CaregiverMatchingPage />} />
      <Route path="/caregiver/health" element={<CaregiverHealthPage />} />
      
      {/* Subscription Routes */}
      <Route path="/subscription" element={<SubscriptionPage />} />
      <Route path="/subscriptions" element={<SubscriptionPage />} />
      <Route path="/subscription/features" element={<SubscriptionFeaturesPage />} />
      <Route path="/subscriptions/features" element={<SubscriptionFeaturesPage />} />
      
      {/* Admin Routes */}
      <Route path="/admin/visit-schedule" element={<AdminVisitSchedulePage />} />
      <Route path="/admin/hero-video-management" element={<HeroVideoManagementPage />} />
      <Route path="/admin/user-journey" element={<UserJourneyPage />} />
      <Route path="/admin/feedback" element={<FeedbackManagementPage />} />
      <Route path="/admin/whatsapp-nudge" element={<WhatsAppNudgePage />} />
      <Route path="/admin/platform-analytics" element={<PlatformAnalyticsPage />} />
      <Route path="/admin/shift-management" element={<ShiftManagementPage />} />
      <Route path="/admin/testimonials" element={<TestimonialManagementPage />} />
      <Route path="/admin/caregiver-screening" element={<ProfessionalScreeningPage />} />
      <Route path="/admin/campaign-links" element={<CampaignLinksPage />} />
      <Route path="/admin/family-care-plans" element={<AdminFamilyCarePlansPage />} />
      <Route path="/admin/onboarding-checklist" element={<AdminOnboardingChecklistPage />} />
      <Route path="/admin/unit-economics" element={<UnitEconomicsPage />} />
      <Route path="/admin/lifecycle-cost" element={<LifecycleCostPage />} />
      <Route path="/admin/pricing-catalog" element={<AdminPricingCatalogPage />} />
      <Route path="/admin/blog" element={<AdminBlogPage />} />
      <Route path="/admin/blog/analytics" element={<BlogAnalyticsLeaderboardPage />} />
      <Route path="/admin/blog/:id" element={<AdminBlogEditorPage />} />
      <Route path="/admin/blog/:postId/analytics" element={<BlogAnalyticsPage />} />
      <Route path="/admin/language-guardrails" element={<AdminLanguageGuardrailsPage />} />

      {/* Legacy Routes */}
      <Route path="/legacy-stories" element={<LegacyStoriesPage />} />
      
      {/* Public Screening Route (token-based, no auth required) */}
      <Route path="/screening/:token" element={<MobileScreeningPage />} />
      
      {/* TAV Core Routes */}
      <Route path="/tav-demo" element={<TavDemo />} />
      <Route path="/tav-dashboard" element={<TavDashboard />} />
      <Route path="/implementation-guide" element={<ImplementationGuide />} />
      
      {/* Marketing Routes */}
      <Route path="/marketing-kit" element={<MarketingKit />} />
      <Route path="/admin/generate-marketing" element={<GenerateMarketingAssets />} />
      <Route path="/admin/video-studio" element={<VideoStudioPage />} />
      <Route path="/admin/reels" element={<ReelStudioPage />} />
      <Route path="/admin/care-coverage" element={<CareCoverageMapPage />} />
      <Route path="/admin/flyer-locations" element={<FlyerLocations />} />
      
      {/* Demo Routes */}
      <Route path="/demo/registration/family" element={<DemoFamilyRegistration />} />
      <Route path="/demo/family/care-assessment" element={<DemoCareAssessment />} />
      <Route path="/demo/family/story" element={<DemoFamilyStory />} />
      
      {/* Debug Routes */}
      <Route path="/debug/supabase" element={<SupabaseDebugPage />} />
      
        {/* Catch all route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </RouteErrorBoundary>
  );
};
