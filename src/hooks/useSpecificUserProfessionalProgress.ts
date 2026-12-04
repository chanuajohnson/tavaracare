import { openProfileStepStatus, matchChatNote, type ChatEvent } from '@/lib/professional/adminStepStatus';
import { supabase } from '@/lib/supabase';

import { useState, useEffect } from 'react';
import { fetchProfileData, fetchDocuments, fetchAssignments, fetchReferences, fetchScreenings, fetchScreeningSessions, fetchProfessionalOnboarding } from './professional/dataFetchers';
import {
  isAccountCreated,
  isProfileComplete,
  isAvailabilitySet,
  hasDocuments,
  hasAssignments,
  hasCertifications,
  hasRequiredReferences,
  hasPassedScreening,
  checkStepAccessibility,
  getDocumentCount,
  getMissingDocumentTypes
} from './professional/completionCheckers';
import { isScreeningDone, countCompletedScreeningSets, isOnboardingStarted } from './professional/completionCheckers';
import { baseSteps, getButtonText, getDocumentNavigationLink, sortProfessionalSteps } from './professional/stepDefinitions';
import { ProfessionalStep, SpecificUserProfessionalProgressData } from './professional/types';

export const useSpecificUserProfessionalProgress = (userId: string): SpecificUserProfessionalProgressData => {
  const [loading, setLoading] = useState(true);
  const [steps, setSteps] = useState<ProfessionalStep[]>([]);

  const checkStepCompletion = async () => {
    if (!userId) {
      console.log('🚫 useSpecificUserProfessionalProgress: No userId provided');
      setLoading(false);
      return;
    }
    
    try {
      setLoading(true);
      console.log('🔍 useSpecificUserProfessionalProgress: Starting check for userId:', userId);
      
      const [profile, documents, assignments, references, screenings, screeningSessions, onboarding] = await Promise.all([
        fetchProfileData(userId),
        fetchDocuments(userId),
        fetchAssignments(userId),
        fetchReferences(userId),
        fetchScreenings(userId),
        fetchScreeningSessions(userId),
        fetchProfessionalOnboarding(userId)
      ]);

      // Admin journey: optional Open profile / contact trial status and match chat activity
      const [opRes, trialRes, chatRes] = await Promise.all([
        supabase.from('caregiver_open_profile' as any).select('status, paid_at').eq('professional_id', userId).maybeSingle(),
        supabase.from('caregiver_contact_trials' as any).select('status, approved_at, expires_at, requested_at').eq('professional_id', userId).maybeSingle(),
        supabase.from('cta_engagement_tracking').select('action_type, created_at').eq('user_id', userId)
          .in('action_type', ['chat_with_family_click', 'match_chat_opened', 'match_chat_locked', 'match_chat_no_number'])
          .order('created_at', { ascending: false }).limit(200),
      ]);
      const openStatus = openProfileStepStatus((opRes.data as any) || null, (trialRes.data as any) || null);
      const chatNote = matchChatNote(((chatRes.data as any[]) || []) as ChatEvent[]);

      // Determine screening session status
      const totalSessions = screeningSessions?.length || 0;
      const completedSessions = screeningSessions?.filter(
        (s: any) => s.status === 'completed' || s.status === 'reviewed'
      ).length || 0;
      const hasPendingSessions = screeningSessions?.some(
        (s: any) => s.status === 'pending' || s.status === 'in_progress'
      ) || false;
      const allSessionsComplete = totalSessions > 0 && completedSessions === totalSessions;
      const screeningComplete = isScreeningDone(screenings, screeningSessions) || allSessionsComplete;
      const setsDone = countCompletedScreeningSets(screeningSessions);

      const processedSteps: ProfessionalStep[] = baseSteps.map(baseStep => {
        let completed = false;
        let accessible = true;
        let link = baseStep.link;

        console.log(`🔍 Checking step ${baseStep.id}: ${baseStep.title}`);

        switch (baseStep.id) {
          case 1:
            completed = isAccountCreated(userId);
            break;
          case 2:
            completed = isProfileComplete(profile);
            break;
          case 3:
            completed = isAvailabilitySet(profile);
            break;
          case 4:
            completed = hasDocuments(documents);
            link = getDocumentNavigationLink(completed);
            break;
          case 5:
            completed = hasRequiredReferences(references);
            break;
          case 6:
            completed = screeningComplete;
            break;
          case 10:
            completed = isOnboardingStarted(onboarding);
            break;
          case 7:
            completed = hasAssignments(assignments);
            accessible = checkStepAccessibility(baseStep.id, userId, profile, documents, references, screenings);
            break;
          case 8:
            completed = hasCertifications(profile);
            break;
          case 11:
            completed = openStatus.completed;
            break;
        }

        console.log(`📊 Step ${baseStep.id} final result: ${completed ? '✅' : '❌'} ${baseStep.title} (accessible: ${accessible})`);

        const documentsCount = getDocumentCount(documents);
        const hasDocsForButtonText = completed && documentsCount > 0;

        return {
          ...baseStep,
          description: baseStep.id === 6 && totalSessions > 0
            ? `${setsDone} of ${totalSessions} question sets completed`
            : baseStep.id === 11 ? openStatus.note
            : baseStep.id === 7 ? `${baseStep.description}. ${chatNote}`
            : baseStep.description,
          link,
          completed,
          accessible,
          buttonText: getButtonText(baseStep, completed, accessible, hasDocsForButtonText, documents, baseStep.id === 6 ? hasPendingSessions : undefined)
        };
      });

      console.log('📈 Final processed steps summary:', processedSteps.map(s => ({
        step: s.id,
        title: s.title,
        completed: s.completed ? '✅' : '❌',
        accessible: s.accessible ? '🔓' : '🔒',
        stage: s.stage,
        link: s.link,
        missingDocs: s.id === 4 ? getMissingDocumentTypes(documents) : undefined
      })));

      setSteps(sortProfessionalSteps(processedSteps));
    } catch (error) {
      console.error("❌ Error in useSpecificUserProfessionalProgress:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      console.log('🚀 useSpecificUserProfessionalProgress: useEffect triggered for userId:', userId);
      checkStepCompletion();
    } else {
      console.log('⚠️ useSpecificUserProfessionalProgress: No userId provided, setting loading false');
      setLoading(false);
    }
  }, [userId]);

  const completedSteps = steps.filter(step => step.completed).length;
  const totalSteps = steps.length;
  const completionPercentage = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  const nextStep = steps.find(step => !step.completed && step.accessible);

  console.log('📊 Final calculation summary:', {
    userId,
    completedSteps,
    totalSteps,
    completionPercentage,
    nextStepTitle: nextStep?.title,
    stagesBreakdown: {
      foundation: steps.filter(s => s.stage === 'foundation').map(s => ({ title: s.title, completed: s.completed, accessible: s.accessible })),
      qualification: steps.filter(s => s.stage === 'qualification').map(s => ({ title: s.title, completed: s.completed, accessible: s.accessible })),
      vetting: steps.filter(s => s.stage === 'vetting').map(s => ({ title: s.title, completed: s.completed, accessible: s.accessible })),
      training: steps.filter(s => s.stage === 'training').map(s => ({ title: s.title, completed: s.completed, accessible: s.accessible })),
      active: steps.filter(s => s.stage === 'active').map(s => ({ title: s.title, completed: s.completed, accessible: s.accessible }))
    }
  });

  return {
    steps,
    completionPercentage,
    nextStep,
    loading
  };
};
