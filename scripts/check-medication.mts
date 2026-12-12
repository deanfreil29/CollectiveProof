import { anyMedicationChanged, digitsOnly, lipidAmount } from "../lib/reviews/medication.ts";

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

assert(anyMedicationChanged(true, false) === true, "BP yes counts");
assert(anyMedicationChanged(false, true) === true, "cholesterol yes counts");
assert(anyMedicationChanged(false, false) === false, "both no is clean");
assert(anyMedicationChanged(null, null, true) === true, "legacy yes when neither answered");
assert(anyMedicationChanged(null, null, false) === false, "legacy no when neither answered");
assert(anyMedicationChanged(false, null, true) === false, "answered BP no is not legacy combo");
assert(digitsOnly("12a8", 3) === "128", "digits strip letters");
assert(digitsOnly("1284", 3) === "128", "digits cap at 3");
assert(lipidAmount("142.75") === "142.75", "lipid keeps two decimals");
assert(lipidAmount("1427") === "142", "lipid whole number caps at 3");

console.log("ok paired medication helpers");
