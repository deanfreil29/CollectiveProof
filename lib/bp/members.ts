import "server-only";

import { BP_MEMBERS_NEEDED } from "@/lib/bp/evidence";
import { EMPTY_BP_COHORT, parseBpCohort, type BpCohort } from "@/lib/bp/cohort";
import { createClient } from "@/lib/supabase/server";

export type { BpCohort };

export async function loadBpCohort(value: number): Promise<BpCohort> {
  try {
    const { supabase } = await createClient();
    const { data, error } = await supabase.rpc("bp_page_cohort", { p_sbp: value });

    if (error) {
      return EMPTY_BP_COHORT;
    }

    return parseBpCohort(data, BP_MEMBERS_NEEDED);
  } catch {
    return EMPTY_BP_COHORT;
  }
}
