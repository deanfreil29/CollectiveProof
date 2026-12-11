const bpMedication = /ace-inhibitors|arbs-explained|calcium-channel-blockers|diuretic|beta-blocker|lisinopril|ramipril|losartan|valsartan|amlodipine|chlorthalidone|spironolactone|metoprolol|clonidine|hydralazine/;
const bpGuide = /blood-pressure|bp-|systolic|diastolic|sodium|potassium|dash|hypertension|energy-drink|renal-denervation|carotid|walking-for-blood|alcohol-and-blood/;

export function bpHubForArticle(article: {
  slug: string;
  condition: "blood_pressure" | "cholesterol" | null;
}): { href: string; label: string } | null {
  if (bpMedication.test(article.slug) || article.condition === "blood_pressure" || bpGuide.test(article.slug)) {
    return { href: "/bp", label: "the blood pressure page" };
  }

  return null;
}
