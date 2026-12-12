export function anyMedicationChanged(
  bp: boolean | null,
  cholesterol: boolean | null,
  fallback: boolean | null = null,
) {
  return Boolean(bp) || Boolean(cholesterol) || (bp === null && cholesterol === null && Boolean(fallback));
}

export function digitsOnly(value: string, max = 3) {
  return value.replace(/\D/g, "").slice(0, max);
}

export function lipidAmount(value: string) {
  const next = value.replace(/[^\d.]/g, "");
  const [whole, ...rest] = next.split(".");

  if (rest.length === 0) {
    return whole.slice(0, 3);
  }

  return `${whole.slice(0, 3)}.${rest.join("").slice(0, 2)}`;
}
