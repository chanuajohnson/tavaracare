import { useState, useEffect } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, CheckCircle2, Circle, User, ClipboardList, Heart, ArrowRight, Unlock, Compass } from 'lucide-react';
import { fetchFamilyProfile, fetchCareAssessment, fetchCareRecipientProfile } from '@/hooks/family/dataFetchers';
import { getFamilyReadinessStatus } from '@/hooks/family/completionCheckers';
import { useFamilyReadiness } from '@/hooks/family/useFamilyReadiness';

interface FamilyReadinessModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReadinessAchieved: () => void;
}

export const FamilyReadinessModal = ({ 
  open, 
  onOpenChange, 
  onReadinessAchieved 
}: FamilyReadinessModalProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  // Pacing answers are helpful, never a requirement for match access.
  const { profile: readinessProfile, refresh: refreshReadiness } = useFamilyReadiness();
  const [isLoading, setIsLoading] = useState(true);
  const [readinessChecks, setReadinessChecks] = useState({
    registrationComplete: false,
    careAssessmentComplete: false,
    storyComplete: false
  });

  const checkStatus = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      
      const [profile, assessment, story] = await Promise.all([
        fetchFamilyProfile(user.id),
        fetchCareAssessment(user.id),
        fetchCareRecipientProfile(user.id)
      ]);

      const status = getFamilyReadinessStatus(profile, assessment, story);
      
      setReadinessChecks({
        registrationComplete: status.registrationComplete,
        careAssessmentComplete: status.careAssessmentComplete,
        storyComplete: status.storyComplete
      });

      // If required steps are complete, notify parent and close modal
      if (status.allReady) {
        setTimeout(() => {
          onReadinessAchieved();
        }, 1000);
      }
    } catch (error) {
      console.error('Error checking family readiness status:', error);
    } finally {
      setTimeout(() => {
        setIsLoading(false);
      }, 800);
    }
  };

  useEffect(() => {
    if (open && user) {
      checkStatus();
      refreshReadiness();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, user]);

  const readinessAnswered = !!readinessProfile;

  const handleReadinessAction = () => {
    navigate('/family/readiness-quiz');
  };

  const handleRegistrationAction = () => {
    navigate('/registration/family');
  };

  const handleCareAssessmentAction = () => {
    navigate('/family/care-assessment?mode=edit');
  };

  const handleStoryAction = () => {
    navigate('/family/story');
  };

  const requiredStepsComplete = readinessChecks.registrationComplete && 
                                 readinessChecks.careAssessmentComplete;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-lg max-h-[90vh] overflow-y-auto mx-auto bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 border-0 shadow-2xl p-3 sm:p-6">
        <DialogHeader className="text-center space-y-2 sm:space-y-4 pb-2">
          <div className="mx-auto relative">
            <div className="w-10 h-10 sm:w-16 sm:h-16 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
              <Unlock className="h-5 w-5 sm:h-8 sm:w-8 text-white" />
            </div>
            <Sparkles className="absolute -top-1 -right-1 h-3 w-3 sm:h-5 sm:w-5 text-purple-500 animate-pulse" />
            <Sparkles className="absolute -bottom-1 -left-1 h-2 w-2 sm:h-3 sm:w-3 text-pink-500 animate-pulse delay-150" />
          </div>
          
          <DialogTitle className="text-base sm:text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent leading-tight">
            Get Set Up to Review Caregivers
          </DialogTitle>
          
          <p className="text-gray-600 text-xs sm:text-sm leading-relaxed px-1 sm:px-2">
            These first steps are free. Next you review available caregivers yourself, choose a support layer, and contact the ones you like.
          </p>
        </DialogHeader>

        <div className="space-y-3 sm:space-y-6 py-2 sm:py-4">
          {isLoading ? (
            <div className="flex flex-col justify-center items-center py-4 sm:py-8 space-y-2 sm:space-y-4">
              <div className="relative">
                <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-4 border-pink-200 border-t-pink-600"></div>
                <Sparkles className="absolute -top-1 -right-1 h-3 w-3 sm:h-5 sm:w-5 text-pink-500 animate-pulse" />
                <Sparkles className="absolute -bottom-1 -left-1 h-2 w-2 sm:h-3 sm:w-3 text-purple-500 animate-pulse delay-150" />
                <Sparkles className="absolute top-1/2 -left-2 sm:-left-3 h-2 w-2 text-blue-500 animate-pulse delay-300" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-sm sm:text-lg font-semibold text-pink-600">
                  Checking your progress! ✨
                </p>
                <p className="text-xs sm:text-sm text-gray-600">
                  Reviewing your family readiness...
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2 sm:space-y-4">
              {/* Family Registration Check */}
              <div className="flex items-center justify-between p-2 sm:p-4 bg-white/70 rounded-lg border border-white/50 shadow-sm gap-2">
                <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                  {readinessChecks.registrationComplete ? (
                    <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-800 text-xs sm:text-base truncate">Complete Registration</p>
                    <p className="text-xs sm:text-sm text-gray-600 truncate">Family profile & care preferences</p>
                  </div>
                </div>
                <div className="flex items-center space-x-1 flex-shrink-0">
                  {readinessChecks.registrationComplete && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200 text-xs hidden sm:inline-flex">
                      Complete
                    </Badge>
                  )}
                  <Button
                    variant={readinessChecks.registrationComplete ? "outline" : "default"}
                    size="sm"
                    onClick={handleRegistrationAction}
                    className="flex items-center space-x-1 text-xs px-2 py-1 sm:px-3 sm:py-2 h-8 sm:h-10"
                  >
                    <User className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="hidden sm:inline whitespace-nowrap">
                      {readinessChecks.registrationComplete ? 'Edit' : 'Complete'}
                    </span>
                    <span className="sm:hidden">
                      {readinessChecks.registrationComplete ? 'Edit' : 'Add'}
                    </span>
                    <ArrowRight className="h-2 w-2 sm:h-3 sm:w-3 flex-shrink-0" />
                  </Button>
                </div>
              </div>

              {/* Care Assessment Check */}
              <div className="flex items-center justify-between p-2 sm:p-4 bg-white/70 rounded-lg border border-white/50 shadow-sm gap-2">
                <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                  {readinessChecks.careAssessmentComplete ? (
                    <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-800 text-xs sm:text-base truncate">Complete Care Assessment</p>
                    <p className="text-xs sm:text-sm text-gray-600 truncate">Care needs & requirements</p>
                  </div>
                </div>
                <div className="flex items-center space-x-1 flex-shrink-0">
                  {readinessChecks.careAssessmentComplete && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200 text-xs hidden sm:inline-flex">
                      Complete
                    </Badge>
                  )}
                  <Button
                    variant={readinessChecks.careAssessmentComplete ? "outline" : "default"}
                    size="sm"
                    onClick={handleCareAssessmentAction}
                    className="flex items-center space-x-1 text-xs px-2 py-1 sm:px-3 sm:py-2 h-8 sm:h-10"
                  >
                    <ClipboardList className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="hidden sm:inline whitespace-nowrap">
                      {readinessChecks.careAssessmentComplete ? 'Edit' : 'Complete'}
                    </span>
                    <span className="sm:hidden">
                      {readinessChecks.careAssessmentComplete ? 'Edit' : 'Add'}
                    </span>
                    <ArrowRight className="h-2 w-2 sm:h-3 sm:w-3 flex-shrink-0" />
                  </Button>
                </div>
              </div>

              {/* Tell Their Story Check - Optional but encouraged */}
              <div className="flex items-center justify-between p-2 sm:p-4 bg-white/70 rounded-lg border border-white/50 shadow-sm gap-2">
                <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                  {readinessChecks.storyComplete ? (
                    <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-800 text-xs sm:text-base truncate">Tell Their Story</p>
                    <p className="text-xs sm:text-sm text-gray-600 truncate">Honor their legacy - Optional</p>
                  </div>
                </div>
                <div className="flex items-center space-x-1 flex-shrink-0">
                  {readinessChecks.storyComplete && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200 text-xs hidden sm:inline-flex">
                      Complete
                    </Badge>
                  )}
                  <Button
                    variant={readinessChecks.storyComplete ? "outline" : "outline"}
                    size="sm"
                    onClick={handleStoryAction}
                    className="flex items-center space-x-1 text-xs px-2 py-1 sm:px-3 sm:py-2 h-8 sm:h-10"
                  >
                    <Heart className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="hidden sm:inline whitespace-nowrap">
                      {readinessChecks.storyComplete ? 'View' : 'Add Story'}
                    </span>
                    <span className="sm:hidden">
                      {readinessChecks.storyComplete ? 'View' : 'Add'}
                    </span>
                    <ArrowRight className="h-2 w-2 sm:h-3 sm:w-3 flex-shrink-0" />
                  </Button>
                </div>
              </div>

              {/* Care Readiness Check - helpful, never required for matches */}
              <div className="flex items-center justify-between p-2 sm:p-4 bg-white/70 rounded-lg border border-white/50 shadow-sm gap-2">
                <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
                  {readinessAnswered ? (
                    <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-800 text-xs sm:text-base truncate">Care Readiness Check</p>
                    <p className="text-xs sm:text-sm text-gray-600 truncate">Where your family is today - Optional</p>
                  </div>
                </div>
                <div className="flex items-center space-x-1 flex-shrink-0">
                  {readinessAnswered && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200 text-xs hidden sm:inline-flex">
                      Complete
                    </Badge>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleReadinessAction}
                    className="flex items-center space-x-1 text-xs px-2 py-1 sm:px-3 sm:py-2 h-8 sm:h-10"
                  >
                    <Compass className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                    <span className="hidden sm:inline whitespace-nowrap">
                      {readinessAnswered ? 'Review' : 'Answer'}
                    </span>
                    <span className="sm:hidden">
                      {readinessAnswered ? 'View' : 'Start'}
                    </span>
                    <ArrowRight className="h-2 w-2 sm:h-3 sm:w-3 flex-shrink-0" />
                  </Button>
                </div>
              </div>

              {/* What comes after the free steps: paid milestone, shown upfront */}
              <div className="p-2 sm:p-4 rounded-lg border border-dashed border-amber-300 bg-amber-50/80 text-left">
                <p className="text-xs sm:text-sm font-semibold text-amber-800 mb-1">After these set up steps, your look ahead:</p>
                <ol className="list-decimal pl-4 space-y-1 text-xs sm:text-sm text-amber-900">
                  <li>Review available caregivers (profiles stay anonymous).</li>
                  <li><span className="font-medium">Payment step:</span> choose your support layer and pay by bank transfer to see caregiver contact details.</li>
                  <li>Vet your caregiver yourself: documents, references, screening answers and a home visit.</li>
                </ol>
                <p className="text-xs text-amber-800 mt-1">Billing for your layer starts once a caregiver is active on your care team.</p>
              </div>

              {/* Success State */}
              {requiredStepsComplete && (
                <div className="text-center p-2 sm:p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                    <p className="font-semibold text-green-700 text-xs sm:text-base">You're set up!</p>
                  </div>
                  <p className="text-xs sm:text-sm text-green-600">
                    Opening available caregivers for you to review...
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="pt-2 sm:pt-4 border-t border-white/30">
          <div className="text-center">
            <p className="text-xs text-gray-500 leading-relaxed">
              You vet and choose your caregiver. Contact details open once you choose and pay for a support layer.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
