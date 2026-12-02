import { MatchOutlook } from "@/components/shared/MatchOutlook";
import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/providers/AuthProvider';
import { supabase } from '@/lib/supabase';
import { PaymentMilestoneTicker } from '@/components/admin/care-plans/PaymentMilestoneTicker';
import { FamilyPlanStatus } from './FamilyPlanStatus';
import { Receipt } from 'lucide-react';

type PlanRow = { id: string; title: string | null; status: string | null };

/**
 * Read-only payment records strip for the family dashboard.
 *
 * A family can have more than one care plan, so we render one ticker per
 * care plan, each clearly labeled with the plan title. Plan-period milestone
 * dates from `onboarding_checklists` are family-wide (not plan-specific yet)
 * and are shown on every ticker as today.
 */
export const PaymentRecordsBanner: React.FC = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState<PlanRow[]>([]);
  const [milestoneDates, setMilestoneDates] = useState<{ startDate?: string | null; endDate?: string | null }>({});
  const [resolved, setResolved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user?.id) return;

      const [planRes, checklistRes] = await Promise.all([
        supabase
          .from('care_plans')
          .select('id, title, status')
          .eq('family_id', user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('onboarding_checklists')
          .select('checked_items')
          .eq('family_id', user.id)
          .maybeSingle(),
      ]);

      if (cancelled) return;

      setPlans((planRes.data as PlanRow[] | null) || []);

      const items = (checklistRes.data?.checked_items as Record<string, unknown> | null) || {};
      setMilestoneDates({
        startDate: (items['post_onboarding_3_date'] as string) || null,
        endDate: (items['post_onboarding_4_date'] as string) || null,
      });

      setResolved(true);
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  if (!user?.id || !resolved) return null;

  return (
    <section aria-label="Your payment records" className="mt-6 mb-4 rounded-lg border border-primary/20 bg-primary/5 p-4 space-y-4">
      <h2 className="flex items-center gap-2 text-sm font-semibold"><Receipt className="h-5 w-5 text-primary" />Your payment records</h2>
      <FamilyPlanStatus embedded />
      <MatchOutlook kind="family" />
      {plans.length === 0 ? (
      <PaymentMilestoneTicker
        embedded
        familyUserId={user.id}
        carePlanId={null}
        mode="family"
        title="Care payments"
        milestoneDates={milestoneDates}
      />
      ) : plans.map((plan) => (
        <PaymentMilestoneTicker
          embedded
          key={plan.id}
          familyUserId={user.id}
          carePlanId={plan.id}
          mode="family"
          title={plan.title || 'Untitled care plan'}
          milestoneDates={milestoneDates}
        />
      ))}
    </section>
  );
};

export default PaymentRecordsBanner;
