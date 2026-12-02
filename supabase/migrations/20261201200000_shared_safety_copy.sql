-- Point stored Learn drafts at the same crisis sentence as lib/readings/safety.ts.
-- The sentence is BP_VERY_HIGH. Do not reword it here.
-- Safe to re-run. This does not publish anything.

update public.articles
set body = replace(
  body,
  $cp_old1$A very high reading calls for a different response. For a nonpregnant adult, if the top number is above 180 or the bottom is above 120 and you have chest pain, shortness of breath, new weakness, trouble speaking, or vision changes, call 911 in the U.S. right away. If you feel well, repeat after at least one minute. If it is still that high, contact your clinician immediately. Stroke symptoms or possible heart attack symptoms warrant emergency help at any reading.$cp_old1$,
  $cp_new1$A very high reading calls for a different response. Rest 5 minutes and recheck. If it's still this high, contact your doctor today. If you have chest pain, shortness of breath, weakness, numbness, or trouble seeing or speaking, call 911.$cp_new1$
)
where body like '%' || $cp_old1$A very high reading calls for a different response. For a nonpregnant adult, if the top number is above 180 or the bottom is above 120 and you have chest pain, shortness of breath, new weakness, trouble speaking, or vision changes, call 911 in the U.S. right away. If you feel well, repeat after at least one minute. If it is still that high, contact your clinician immediately. Stroke symptoms or possible heart attack symptoms warrant emergency help at any reading.$cp_old1$ || '%';

update public.articles
set body = replace(
  body,
  $cp_old2$A reading of 180/120 mmHg or higher should be repeated after at least one minute. A very high reading with chest pain, shortness of breath, weakness, vision change, or difficulty speaking needs emergency care.$cp_old2$,
  $cp_new2$Rest 5 minutes and recheck. If it's still this high, contact your doctor today. If you have chest pain, shortness of breath, weakness, numbness, or trouble seeing or speaking, call 911.$cp_new2$
)
where body like '%' || $cp_old2$A reading of 180/120 mmHg or higher should be repeated after at least one minute. A very high reading with chest pain, shortness of breath, weakness, vision change, or difficulty speaking needs emergency care.$cp_old2$ || '%';

update public.articles
set body = replace(
  body,
  $cp_old3$If a reading is 180/120 mmHg or higher, wait at least one minute and check again. Seek urgent medical help for a very high reading with symptoms such as chest pain, shortness of breath, weakness, vision change, or difficulty speaking.$cp_old3$,
  $cp_new3$Rest 5 minutes and recheck. If it's still this high, contact your doctor today. If you have chest pain, shortness of breath, weakness, numbness, or trouble seeing or speaking, call 911.$cp_new3$
)
where body like '%' || $cp_old3$If a reading is 180/120 mmHg or higher, wait at least one minute and check again. Seek urgent medical help for a very high reading with symptoms such as chest pain, shortness of breath, weakness, vision change, or difficulty speaking.$cp_old3$ || '%';
