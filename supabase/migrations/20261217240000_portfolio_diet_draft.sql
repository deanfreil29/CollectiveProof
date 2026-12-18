-- Refresh the unpublished Portfolio Diet draft (17%, four pillars).
-- Leave status and content_review_status as draft.

update public.missions
set
  name = 'Try the Portfolio Diet',
  instructions = $port_ins$The Portfolio diet stacks four LDL-lowering foods: gel-forming fiber (oats, barley, beans, psyllium), plant sterols, nuts, and soy or other plant protein.

Added to a low-saturated-fat diet in people with high cholesterol, that pattern lowered LDL by about 17% versus comparison diets. That is the same result as 0.73 mmol/L (about 28 mg/dL) in the same paper.

Each day, aim for about 45 g of nuts (a generous handful or two small handfuls), about 45 g of plant protein such as soy or beans (for example roughly ½ cup tofu plus beans across meals), about 20 g of gel-forming fiber from oats, barley, beans, or psyllium, and about 2 g of plant sterols from fortified spreads, yogurts, yogurt drinks, or juices labeled with plant sterols or stanols (add labeled amounts until you reach about 2 g).

Use these foods to replace butter or fatty meat, not to add extra calories on top. If you already do the oat or bean challenge, count those foods toward today's targets.

Log each of the four amounts daily. Compare LDL before you start with your result near day 42 or at your next planned cholesterol test.

Add fiber slowly to ease gas or bloating. If using psyllium, mix each dose with at least 8 ounces of water and keep it about two hours from medicines taken by mouth. If you have a nut or soy allergy or a prescribed kidney diet, ask for safe substitutions. Avoid foods with added plant sterols during pregnancy or breastfeeding, or if you have sitosterolemia. Keep taking prescribed medicines. Do not stop or change them.$port_ins$,
  how_it_works = $port_steps$["The Portfolio diet stacks four LDL-lowering foods: gel-forming fiber (oats, barley, beans, psyllium), plant sterols, nuts, and soy or other plant protein.","Added to a low-saturated-fat diet in people with high cholesterol, that pattern lowered LDL by about 17% versus comparison diets. That is the same result as 0.73 mmol/L (about 28 mg/dL) in the same paper.","Each day, aim for about 45 g of nuts, about 45 g of plant protein such as soy or beans, about 20 g of gel-forming fiber from oats, barley, beans, or psyllium, and about 2 g of plant sterols from labeled fortified foods.","Use these foods to replace butter or fatty meat. If you already do the oat or bean challenge, count those foods toward today's targets.","Keep taking prescribed medicines. Do not stop or change them."]$port_steps$::jsonb,
  science_note = $port_note$Chiavaroli et al., Prog Cardiovasc Dis 2018: about 17% (0.73 mmol/L, about 28 mg/dL) lower LDL when the Portfolio pattern was added to a low-saturated-fat diet in people with high cholesterol. Those two figures are the same result.$port_note$,
  sources = jsonb_build_array(
    jsonb_build_object(
      'label', $port_src0$Chiavaroli L, Nishi SK, Khan TA, et al. Portfolio Dietary Pattern and Cardiovascular Disease: A Systematic Review and Meta-analysis of Controlled Trials. Prog Cardiovasc Dis 2018. PMID 29807048$port_src0$,
      'url', $port_url0$https://pubmed.ncbi.nlm.nih.gov/29807048/$port_url0$
    )
  )
where slug = 'try-the-portfolio-diet'
  and status = 'draft'
  and content_review_status = 'draft';
