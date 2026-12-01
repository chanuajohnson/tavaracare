import { useEnhancedProfessionalProgress } from '@/hooks/useEnhancedProfessionalProgress';

/** Compatibility adapter: TAV shares the dashboard's stable-ID steps and completion checks. */
export const useProfessionalProgress = () => {
  const progress = useEnhancedProfessionalProgress();
  return {
    steps: progress.steps,
    completionPercentage: progress.overallProgress,
    nextStep: progress.nextStep,
    currentStage: progress.currentStage,
    completedSteps: progress.completedSteps,
    totalSteps: progress.totalSteps,
    loading: progress.loading
  };
};
