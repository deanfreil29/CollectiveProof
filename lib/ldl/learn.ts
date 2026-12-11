const lipidMedication = /ezetimibe|statin|pcsk9|bempedoic|inclisiran|atorvastatin|rosuvastatin|simvastatin|pravastatin|lovastatin|fluvastatin|pitavastatin|evolocumab|alirocumab|icosapent|fenofibrate|gemfibrozil|cholestyramine|colesevelam|niacin|lomitapide|evinacumab|omega-3/;
const lipidGuide = /ldl|cholesterol|lipid|triglyceride|apob|non-hdl|psyllium|oats|sterol|portfolio|saturated-fat|olive-canola|nuts-and-soy|beans-for-ldl|french-press|eggs-raise|mediterranean|low-carb|pci-stents|cabg|apheresis|soluble-fiber/;

export function ldlHubForArticle(article: {
  slug: string;
  section: string;
  condition: "blood_pressure" | "cholesterol" | null;
}): { href: string; label: string } | null {
  if (lipidMedication.test(article.slug) || article.condition === "cholesterol" || lipidGuide.test(article.slug)) {
    return { href: "/ldl", label: "the LDL page" };
  }

  return null;
}
