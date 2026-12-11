import "server-only";

import { lastBpFromReadings, lastLdlFromReadings, lastLipidFromReadings } from "@/lib/readings/lookup";
import { loadOwnReadings } from "@/lib/readings/load";

export async function loadLastLdl() {
  try {
    return lastLdlFromReadings(await loadOwnReadings());
  } catch {
    return null;
  }
}

export async function loadLastBp() {
  try {
    return lastBpFromReadings(await loadOwnReadings());
  } catch {
    return null;
  }
}

export async function loadLastLipid(metric: "hdl" | "triglycerides" | "apob") {
  try {
    return lastLipidFromReadings(await loadOwnReadings(), metric);
  } catch {
    return null;
  }
}
