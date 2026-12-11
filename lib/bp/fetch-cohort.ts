import { BP_MEMBERS_NEEDED } from "@/lib/bp/evidence";
import { EMPTY_BP_COHORT, parseBpCohort, type BpCohort } from "@/lib/bp/cohort";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export async function fetchBpCohort(value: number): Promise<BpCohort> {
  try {
    const supabase = createBrowserSupabase();

    if (!supabase) {
      return EMPTY_BP_COHORT;
    }

    const { data, error } = await supabase.rpc("bp_page_cohort", { p_sbp: value });

    if (error) {
      return EMPTY_BP_COHORT;
    }

    return parseBpCohort(data, BP_MEMBERS_NEEDED);
  } catch {
    return EMPTY_BP_COHORT;
  }
}
