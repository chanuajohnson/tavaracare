import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/providers/AuthProvider";
import { supabase } from "@/integrations/supabase/client";
import { CareArea } from "@/lib/family/careLocation";

export function useFamilyCareArea() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["family-care-area", user?.id],
    enabled: !!user?.id,
    queryFn: async (): Promise<CareArea | null> => {
      const { data, error } = await supabase.rpc("get_family_care_area", { _user_id: user?.id });
      if (error) throw error;
      return data as CareArea | null;
    },
  });
}