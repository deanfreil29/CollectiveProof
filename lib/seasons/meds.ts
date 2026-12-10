export type SeasonMed = {
  id: string;
  label: string;
  kind: "lipid" | "red_yeast_rice" | "bp" | "glp1" | "procedure" | "none";
  group: "Blood pressure" | "Cholesterol" | "Other";
};

/** Names a member can recognize. Stored as the existing private med kinds, so scoring stays the same. */
export const seasonMeds: SeasonMed[] = [
  { id: "bp_amlodipine", label: "Amlodipine (Norvasc)", kind: "bp", group: "Blood pressure" },
  { id: "bp_atenolol", label: "Atenolol", kind: "bp", group: "Blood pressure" },
  { id: "bp_benazepril", label: "Benazepril (Lotensin)", kind: "bp", group: "Blood pressure" },
  { id: "bp_bisoprolol", label: "Bisoprolol", kind: "bp", group: "Blood pressure" },
  { id: "bp_carvedilol", label: "Carvedilol (Coreg)", kind: "bp", group: "Blood pressure" },
  { id: "bp_chlorthalidone", label: "Chlorthalidone", kind: "bp", group: "Blood pressure" },
  { id: "bp_clonidine", label: "Clonidine", kind: "bp", group: "Blood pressure" },
  { id: "bp_diltiazem", label: "Diltiazem", kind: "bp", group: "Blood pressure" },
  { id: "bp_enalapril", label: "Enalapril", kind: "bp", group: "Blood pressure" },
  { id: "bp_hydralazine", label: "Hydralazine", kind: "bp", group: "Blood pressure" },
  { id: "bp_hctz", label: "Hydrochlorothiazide", kind: "bp", group: "Blood pressure" },
  { id: "bp_indapamide", label: "Indapamide", kind: "bp", group: "Blood pressure" },
  { id: "bp_irbesartan", label: "Irbesartan", kind: "bp", group: "Blood pressure" },
  { id: "bp_lisinopril", label: "Lisinopril", kind: "bp", group: "Blood pressure" },
  { id: "bp_losartan", label: "Losartan (Cozaar)", kind: "bp", group: "Blood pressure" },
  { id: "bp_metoprolol", label: "Metoprolol", kind: "bp", group: "Blood pressure" },
  { id: "bp_nebivolol", label: "Nebivolol (Bystolic)", kind: "bp", group: "Blood pressure" },
  { id: "bp_nifedipine", label: "Nifedipine", kind: "bp", group: "Blood pressure" },
  { id: "bp_olmesartan", label: "Olmesartan", kind: "bp", group: "Blood pressure" },
  { id: "bp_ramipril", label: "Ramipril", kind: "bp", group: "Blood pressure" },
  { id: "bp_spironolactone", label: "Spironolactone", kind: "bp", group: "Blood pressure" },
  { id: "bp_telmisartan", label: "Telmisartan", kind: "bp", group: "Blood pressure" },
  { id: "bp_valsartan", label: "Valsartan", kind: "bp", group: "Blood pressure" },
  { id: "bp_verapamil", label: "Verapamil", kind: "bp", group: "Blood pressure" },
  { id: "bp_other", label: "Other blood pressure medication", kind: "bp", group: "Blood pressure" },
  { id: "lipid_alirocumab", label: "Alirocumab (Praluent)", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_atorvastatin", label: "Atorvastatin (Lipitor)", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_bempedoic", label: "Bempedoic acid (Nexletol)", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_colesevelam", label: "Colesevelam (Welchol)", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_evolocumab", label: "Evolocumab (Repatha)", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_ezetimibe", label: "Ezetimibe (Zetia)", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_fenofibrate", label: "Fenofibrate", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_fluvastatin", label: "Fluvastatin", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_gemfibrozil", label: "Gemfibrozil", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_icosapent", label: "Icosapent ethyl (Vascepa)", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_inclisiran", label: "Inclisiran (Leqvio)", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_lovastatin", label: "Lovastatin", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_pitavastatin", label: "Pitavastatin (Livalo)", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_pravastatin", label: "Pravastatin", kind: "lipid", group: "Cholesterol" },
  { id: "red_yeast_rice", label: "Red yeast rice", kind: "red_yeast_rice", group: "Cholesterol" },
  { id: "lipid_rosuvastatin", label: "Rosuvastatin (Crestor)", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_simvastatin", label: "Simvastatin (Zocor)", kind: "lipid", group: "Cholesterol" },
  { id: "lipid_other", label: "Other cholesterol medication", kind: "lipid", group: "Cholesterol" },
  { id: "glp1_dulaglutide", label: "Dulaglutide (Trulicity)", kind: "glp1", group: "Other" },
  { id: "glp1_liraglutide", label: "Liraglutide (Victoza, Saxenda)", kind: "glp1", group: "Other" },
  { id: "glp1_semaglutide", label: "Semaglutide (Ozempic, Wegovy)", kind: "glp1", group: "Other" },
  { id: "glp1_tirzepatide", label: "Tirzepatide (Mounjaro, Zepbound)", kind: "glp1", group: "Other" },
  { id: "procedure", label: "A procedure", kind: "procedure", group: "Other" },
  { id: "none", label: "None of these", kind: "none", group: "Other" },
];

export const seasonMedGroups = ["Blood pressure", "Cholesterol", "Other"] as const;

export function seasonMedKinds(selected: string[]) {
  const kinds = new Set<string>();
  for (const id of selected) {
    const med = seasonMeds.find((item) => item.id === id);
    if (med) kinds.add(med.kind);
  }
  return [...kinds];
}
