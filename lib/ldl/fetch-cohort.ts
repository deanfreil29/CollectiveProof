import { MEMBERS_NEEDED } from "@/lib/ldl/evidence";
import { EMPTY_LDL_COHORT, parseLdlCohort, type LdlCohort } from "@/lib/ldl/cohort";
import { createBrowserSupabase } from "@/lib/supabase/browser";

export async function fetchLdlCohort(value: number): Promise<LdlCohort> {
  try {
    const supabase = createBrowserSupabase();

    if (!supabase) {
      return EMPTY_LDL_COHORT;
    }

    const { data, error } = await supabase.rpc("ldl_page_cohort", { p_ldl: value });

    if (error) {
      return EMPTY_LDL_COHORT;
    }

    return parseLdlCohort(data, MEMBERS_NEEDED);
  } catch {
    return EMPTY_LDL_COHORT;
  }
}
