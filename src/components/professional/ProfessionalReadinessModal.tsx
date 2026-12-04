
import { supabase } from '@/integrations/supabase/client';
import { useState, useEffect } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { useNavigate } from 'react-router-dom';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Sparkles, CheckCircle2, Circle, FileText, User, ArrowRight, Unlock, Shield, Award, CreditCard, Users, X } from 'lucide-react';
import { fetchProfileData, fetchDocuments, fetchReferences, fetchScreenings } from '@/hooks/professional/dataFetchers';
import { isProfileComplete, getMissingDocumentTypes, hasAllRequiredDocuments, REQUIRED_DOCUMENT_TYPES, hasRequiredReferences, hasPassedScreening } from '@/hooks/professional/completionCheckers';
import { getProfessionalRegistrationLink, getDocumentNavigationLink } from '@/hooks/professional/stepDefinitions';
import { markReadinessReturn } from '@/lib/professional/readinessReturn';

interface ProfessionalReadinessModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReadinessAchieved: () => void;
}

export const ProfessionalReadinessModal = ({ 
  open, 
  onOpenChange, 
  onReadinessAchieved 
}: ProfessionalReadinessModalProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [readinessChecks, setReadinessChecks] = useState({
    profileComplete: false,
    hasIdentification: false,
    hasCertificate: false,
    hasBackgroundCheck: false,
    hasReferences: false,
    hasScreeningPassed: false
  });
  const [screening, setScreening] = useState<{ done: number; total: number; nextToken: string | null }>({ done: 0, total: 0, nextToken: null });

  console.log('[ProfessionalReadinessModal] Render with props:', {
    open,
    hasUser: !!user,
    userId: user?.id,
    isLoading,
    readinessChecks
  });

  const checkStatus = async () => {
    if (!user?.id) {
      console.log('[ProfessionalReadinessModal] No user ID, skipping status check');
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      console.log('[ProfessionalReadinessModal] Starting status check for user:', user.id);
      
      const [profile, documents, references, screenings, sessionsRes] = await Promise.all([
        fetchProfileData(user.id),
        fetchDocuments(user.id),
        fetchReferences(user.id),
        fetchScreenings(user.id),
        supabase.from('screening_sessions').select('status, access_token, created_at').eq('professional_id', user.id).order('created_at', { ascending: true })
      ]);

      console.log('[ProfessionalReadinessModal] Fetched data:', {
        profile: profile ? {
          professional_type: profile.professional_type,
          years_of_experience: profile.years_of_experience
        } : null,
        documentsCount: documents.length,
        documentTypes: documents.map(d => d.document_type),
        referencesCount: references.length,
        screeningsCount: screenings.length
      });

      const profileComplete = isProfileComplete(profile);
      
      const documentTypes = documents.map(doc => doc.document_type);
      const hasIdentification = documentTypes.includes('identification');
      const hasCertificate = documentTypes.includes('certificate');
      const hasBackgroundCheck = documentTypes.includes('background_check');
      const refsComplete = hasRequiredReferences(references);
      const sessionRows = ((sessionsRes.data as { status: string; access_token: string }[] | null) ?? []);
      const doneSets = sessionRows.filter(s => s.status === 'completed' || s.status === 'reviewed').length;
      const nextSet = sessionRows.find(s => s.status !== 'completed' && s.status !== 'reviewed');
      setScreening({ done: doneSets, total: sessionRows.length, nextToken: nextSet?.access_token ?? null });
      // All question sets must be answered before this step counts as done here.
      const screeningPassed = sessionRows.length > 0
        ? doneSets >= sessionRows.length
        : hasPassedScreening(screenings, sessionRows);
      
      const newReadinessChecks = {
        profileComplete,
        hasIdentification,
        hasCertificate,
        hasBackgroundCheck,
        hasReferences: refsComplete,
        hasScreeningPassed: screeningPassed
      };

      console.log('[ProfessionalReadinessModal] Readiness checks:', newReadinessChecks);
      
      setReadinessChecks(newReadinessChecks);

      const allComplete = profileComplete && hasIdentification && hasCertificate && hasBackgroundCheck && refsComplete && screeningPassed;
      if (allComplete) {
        console.log('[ProfessionalReadinessModal] All requirements complete, notifying parent');
        setTimeout(() => {
          onReadinessAchieved();
        }, 1000);
      }
    } catch (error) {
      console.error('[ProfessionalReadinessModal] Error checking readiness status:', error);
    } finally {
      setIsLoading(false);
      console.log('[ProfessionalReadinessModal] Loading complete, modal should be visible');
    }
  };

  useEffect(() => {
    console.log('[ProfessionalReadinessModal] Effect triggered:', { open, hasUser: !!user });
    if (open && user) {
      checkStatus();
    }
  }, [open, user]);

  const handleProfileAction = () => {
    console.log('[ProfessionalReadinessModal] Profile action clicked');
    const link = getProfessionalRegistrationLink(readinessChecks.profileComplete);
    markReadinessReturn();
    navigate(link);
  };

  const handleDocumentAction = (documentType: string) => {
    console.log('[ProfessionalReadinessModal] Document action clicked:', documentType);
    const link = getDocumentNavigationLink(true);
    markReadinessReturn();
    navigate(`${link}&type=${documentType}`);
  };

  const handleReferencesAction = () => {
    console.log('[ProfessionalReadinessModal] References action clicked');
    markReadinessReturn();
    navigate('/professional/profile?tab=references');
  };

  const handleScreeningAction = () => {
    markReadinessReturn();
    navigate(screening.nextToken ? `/screening/${screening.nextToken}` : '/professional/screening');
  };

  const allReady = readinessChecks.profileComplete && 
                   readinessChecks.hasIdentification && 
                   readinessChecks.hasCertificate && 
                   readinessChecks.hasBackgroundCheck &&
                   readinessChecks.hasReferences &&
                   readinessChecks.hasScreeningPassed;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto mx-auto">
        <DialogHeader className="text-center space-y-4 pb-2">
          <div className="mx-auto relative">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Unlock className="h-8 w-8 text-white" />
            </div>
            <Sparkles className="absolute -top-1 -right-1 h-5 w-5 text-purple-500 animate-pulse" />
            <Sparkles className="absolute -bottom-1 -left-1 h-3 w-3 text-blue-500 animate-pulse delay-150" />
          </div>
          
          <DialogTitle className="text-2xl font-bold text-blue-600">
            Get Ready for Families to Review You
          </DialogTitle>
          
          <DialogDescription className="text-gray-600 text-sm leading-relaxed">
            Families review your profile, documents, references and screening answers, then contact you themselves.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {isLoading ? (
            <div className="flex flex-col justify-center items-center py-8 space-y-4">
              <div className="relative">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
                <Sparkles className="absolute -top-1 -right-1 h-5 w-5 text-blue-500 animate-pulse" />
              </div>
              <div className="text-center space-y-1">
                <p className="text-lg font-semibold text-blue-600">
                  Checking your progress! ✨
                </p>
                <p className="text-sm text-gray-600">
                  Reviewing your professional readiness...
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Profile Completion Check */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  {readinessChecks.profileComplete ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-800 text-base">Complete Profile</p>
                    <p className="text-sm text-gray-600">Professional type & experience</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  {readinessChecks.profileComplete && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                      Complete
                    </Badge>
                  )}
                  <Button
                    variant={readinessChecks.profileComplete ? "outline" : "default"}
                    size="sm"
                    onClick={handleProfileAction}
                    className="flex items-center space-x-1"
                  >
                    <User className="h-4 w-4" />
                    <span>{readinessChecks.profileComplete ? 'Edit' : 'Complete'}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              {/* Upload Identification */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  {readinessChecks.hasIdentification ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-800 text-base">Upload Identification</p>
                    <p className="text-sm text-gray-600">Valid ID document</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  {readinessChecks.hasIdentification && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                      Uploaded
                    </Badge>
                  )}
                  <Button
                    variant={readinessChecks.hasIdentification ? "outline" : "default"}
                    size="sm"
                    onClick={() => handleDocumentAction('identification')}
                    className="flex items-center space-x-1"
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>{readinessChecks.hasIdentification ? 'Edit' : 'Upload'}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              {/* Upload Certificate */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  {readinessChecks.hasCertificate ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-800 text-base">Upload Certification</p>
                    <p className="text-sm text-gray-600">Professional credentials</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  {readinessChecks.hasCertificate && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                      Uploaded
                    </Badge>
                  )}
                  <Button
                    variant={readinessChecks.hasCertificate ? "outline" : "default"}
                    size="sm"
                    onClick={() => handleDocumentAction('certificate')}
                    className="flex items-center space-x-1"
                  >
                    <Award className="h-4 w-4" />
                    <span>{readinessChecks.hasCertificate ? 'Edit' : 'Upload'}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              {/* Upload Background Check */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  {readinessChecks.hasBackgroundCheck ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-800 text-base">Upload Police Certificate</p>
                    <p className="text-sm text-gray-600">To ensure you're a Vetted Professional</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  {readinessChecks.hasBackgroundCheck && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                      Uploaded
                    </Badge>
                  )}
                  <Button
                    variant={readinessChecks.hasBackgroundCheck ? "outline" : "default"}
                    size="sm"
                    onClick={() => handleDocumentAction('background_check')}
                    className="flex items-center space-x-1"
                  >
                    <Shield className="h-4 w-4" />
                    <span>{readinessChecks.hasBackgroundCheck ? 'Edit' : 'Upload'}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              {/* Submit References */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  {readinessChecks.hasReferences ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-800 text-base">Submit 2 References</p>
                    <p className="text-sm text-gray-600">Professional or employer references</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  {readinessChecks.hasReferences && (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                      Submitted
                    </Badge>
                  )}
                  <Button
                    variant={readinessChecks.hasReferences ? "outline" : "default"}
                    size="sm"
                    onClick={handleReferencesAction}
                    className="flex items-center space-x-1"
                  >
                    <Users className="h-4 w-4" />
                    <span>{readinessChecks.hasReferences ? 'Edit' : 'Add'}</span>
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              </div>

              {/* Screening Questions */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                <div className="flex items-center space-x-3 flex-1 min-w-0">
                  {readinessChecks.hasScreeningPassed ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="h-5 w-5 text-gray-400 flex-shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-gray-800 text-base">Screening Questions</p>
                    <p className="text-sm text-gray-600">
                      {readinessChecks.hasScreeningPassed
                        ? "Done. Families with paid access can read your answers. You don't need to do anything else here."
                        : `${screening.total > 0 ? `${screening.done} of ${screening.total} sets answered. ` : ''}Answer the question sets. Families with paid access read your answers when choosing a caregiver, so finishing them helps families decide.`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 flex-shrink-0">
                  {readinessChecks.hasScreeningPassed ? (
                    <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
                      Answered
                    </Badge>
                  ) : (
                    <Button size="sm" onClick={handleScreeningAction} className="flex items-center space-x-1">
                      <Shield className="h-4 w-4" />
                      <span>
                        {screening.total > 0
                          ? `${screening.done === 0 ? 'Begin' : 'Start'} set ${Math.min(screening.done + 1, screening.total)} of ${screening.total}`
                          : 'Begin screening'}
                      </span>
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>

              {/* What comes next, including the optional paid step */}
              <div className="p-4 rounded-lg border border-dashed border-amber-300 bg-amber-50/80 text-left">
                <p className="text-sm font-semibold text-amber-800 mb-1">What happens next</p>
                <ol className="list-decimal pl-4 space-y-1 text-sm text-amber-900">
                  <li>Families review your profile, documents, references and screening answers.</li>
                  <li>Families contact you directly once they pay for contact access.</li>
                  <li><span className="font-medium">Optional paid:</span> Open profile ($25 USD / $169 TTD monthly) lets signed-in families see your details right away.</li>
                  <li><span className="font-medium">Or request a free contact trial:</span> Seven days from Tavara's manual approval. Contact-only, no private-record release, automatic charge or guarantee of work. Request it in the Open profile section of your dashboard.</li>
                </ol>
                <p className="text-sm font-semibold text-amber-800 mt-3 mb-1">Things you can do now, free</p>
                <ul className="list-disc pl-4 space-y-1 text-sm text-amber-900">
                  <li>Check your availability: the days, hours and areas you can work are up to date.</li>
                  <li>Keep your profile current: experience, care types and a friendly bio.</li>
                  <li>Share that you are listed on tavara.care on your WhatsApp status, Instagram and Facebook stories.</li>
                  <li>Follow the Tavara.Care WhatsApp channel and invite caregivers you trust to join.</li>
                </ul>
              </div>

              {/* Success State */}
              {allReady && (
                <div className="text-center p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <CheckCircle2 className="h-5 w-5 text-green-600" />
                    <p className="font-semibold text-green-700">All Set!</p>
                  </div>
                  <p className="text-sm text-green-600">
                    Families can now review your profile...
                  </p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="pt-4 border-t">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500">
              Submit accurate, verifiable documents. Choose monthly Open profile or request a seven-day contact-only trial from your dashboard.
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                console.log('[ProfessionalReadinessModal] Close button clicked');
                onOpenChange(false);
              }}
              className="text-xs text-gray-600 hover:text-gray-800"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
