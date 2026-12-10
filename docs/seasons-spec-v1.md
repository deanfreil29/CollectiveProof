# Collective Proof: Seasons Feature Spec (v1)

Stack: Next.js (App Router) + Tailwind + Supabase (Postgres, Auth, RLS, pg_cron) + Vercel + Stripe. Follow the existing design system (Atkinson Hyperlegible Next body, Fraunces headings, deep teal #0F5C5C, 44px+ tap targets, body text 17-18px, never color alone). All medical copy and every clinical threshold in this file is DRAFT, needs review by the product owner (a cardiologist). Put every threshold in the season_config table or a config file, never hard-coded in components.

Every `season_config` value is JSON with `"draft": true` and `"needsReview": true`. Do not treat those numbers as approved medicine. Registration reads them from `season_config`. Components do not hard-code them.

## 1. What a Season is

A Season is a 3-month, outcome-based competition on fixed dates, like a race.

Users enter a Cholesterol Season (LDL), a Blood Pressure Season (BP), or both. Each is a separate entry with its own results.

Users can do any mix of missions during the season. Missions do not affect ranking. Only outcomes rank.

Work done before the season start does not count. Everyone's clock starts the same day.

Four seasons per year, on calendar quarters, using America/Los_Angeles calendar dates (January 1 is the date, not a UTC instant):

- Winter: January 1 through March 31
- Spring: April 1 through June 30
- Summer: July 1 through September 30
- Fall: October 1 through December 31

Enrollment opens 28 days before `starts_on` and closes on `starts_on`. Winter 2027 starts 2027-01-01, so enrollment opens 2026-12-04 and closes 2027-01-01. The slug is `winter-2027`.

`ensure_calendar_seasons` inserts the quarter that contains today and the next quarter. It also inserts the following quarter when that quarter's enrollment is already open or opens within 28 days. With a 28-day lead, a normal run adds the current quarter and the next one. Opening a season screen calls the same function, so the next quarter appears without a typed date and without pg_cron. Insert uses `on conflict (slug) do nothing`. A re-run does not change a season that already exists, does not change `season_config`, and does not delete a season an admin added. The admin form can still add a season that is not already on the list. It does not edit a saved season.

The LDL finish window on a calendar season is the last 14 days of the quarter (`ends_on` minus 13 days) through 14 days after `ends_on`. Official results are the next day. Winter 2027's finish window is 2027-03-18 through 2027-04-14, and official results are 2027-04-15. That is the shape in the table below (last 2 weeks of the season, plus 2 weeks after, results the next day) anchored on the quarter end.

The table below is the earlier 13-week illustration, with Winter 2027 starting January 4. It is not the season the calendar creates. Section 14 still uses that illustration. Those runners are not seeded.

Example timeline from the earlier illustration: Winter 2027

| Field | Date |
| --- | --- |
| registration_opens | 2026-12-07 (4 weeks before start) |
| starts_on | 2027-01-04 (Week 1) |
| ends_on | 2027-04-04 (end of Week 13) |
| LDL baseline window | 2026-11-23 to 2027-01-03 (42 days before start) |
| BP baseline window | the 7 days ending 2027-01-03 (must fall inside the registration window) |
| Suggested LDL splits | Week 4 (Jan 25), Week 6 (Feb 8), Week 8 (Feb 22) |
| LDL finish window | 2027-03-22 to 2027-04-18 (last 2 weeks of season + 2 weeks after) |
| BP finish | 7-day average ending ends_on |
| official_results_on | 2027-04-19 |

Week N starts at starts_on + 7*(N-1) days.

Season status is derived from the dates and stored for querying. The sequence is upcoming → registration → active → finishing (finish window open) → final (official results posted).

| Status | When |
| --- | --- |
| upcoming | Before `registration_opens` |
| registration | From `registration_opens` until the day before `starts_on` |
| active | From `starts_on` through `ends_on` |
| finishing | After `ends_on` and before `official_results_on` |
| final | On or after `official_results_on` |

The LDL finish window opens during the active status (the last 2 weeks) and stays open through the finishing status (2 weeks after `ends_on`). Finish labs in that whole window count. Registration closes at `starts_on`. There are no late entries.

Phase S1 computes this with `season_phase_on`. It does not write a status column and it does not use pg_cron.

## 2. Eligibility and registration

### Who can enter

Age 18+ (check profile date of birth or age attestation). Seasons are adult-only regardless of the site's general age gate.

Not pregnant. If a user reports pregnancy mid-season, the entry becomes withdrawn with reason pregnancy: no penalty, data excluded from boards and pooled stats.

Pro members: entry included. Free users: buy a single-season entry via Stripe (`SEASON_ENTRY_PRICE`, placeholder $29, stored as 2900 cents). Gift subscriptions that include Pro also include seasons.

### Registration flow (one screen per step, large buttons)

1. Choose condition(s): Cholesterol, Blood pressure, or Both. Choosing Both creates two entries. Phase S1 registers Cholesterol only. Blood pressure and Both stay visible and disabled.
2. Enter baseline.
   - LDL: value, unit (mg/dL default; accept mmol/L and convert ×38.67), date measured, source, LDL method, and triglycerides (optional but prompted). Must be measured inside the LDL baseline window.
   - BP: guided 7-day home protocol inside the registration window (Section 5). Not built in S1.
3. Med status questions (Section 4). Private.
4. Optional personal goal (e.g., "my doctor wants me under 70"). Private. Used only for the "Hit My Goal" badge.
5. Optional starting missions (can change anytime).
6. Optional leaderboard filters: age group (auto from DOB), sex, heart history (opt-in, sensitive; explain why it's asked). Heart history is asked only as an optional board filter. It is not shown on a shared surface.
7. Lab ordering options shown with affiliate disclosure (reuse the existing lab-ordering component: Function Health, Superpower, Own Your Labs, "ask your doctor").
8. Confirmation: season "bib" number (sequential per season and condition, zero-padded, e.g., #0412) and username flair. Example: `Winter '27 #0412` when that is the season name.

### Validation and safety at registration

These checks read `season_config`. The numbers below are the draft defaults.

- LDL ≥ 190 mg/dL: mandatory "Check with your doctor first." screen (must acknowledge to continue). 189 does not open that screen.
- LDL plausible range 10–400 mg/dL, else block with "Double-check this number." 10 and 400 are allowed. 9.99 and 400.01 are blocked. mmol/L is multiplied by 38.67 before this check and before the 190 check. The member's entered unit is what gets stored.
- Triglycerides ≥ 400 mg/dL: LDL method must be direct for both baseline and finish, or the entry can't be ranked (still allowed to finish). Show the explanation stored on `triglycerides_direct_ldl_mg_dl`. 399.99 does not trip this rule.
- BP: any single reading ≥ 180 systolic or ≥ 120 diastolic → red-flag screen; entry is blocked from starting until the user confirms they've seen a doctor. Stored for later. S1 does not run this flow.
- BP home average ≥ 145 systolic or ≥ 90 diastolic: user must tick "my doctor knows about my blood pressure." Stored for later. S1 does not run this flow.
- Registration closes at `starts_on`. No late entries.

The LDL baseline window is `starts_on` minus `ldl_baseline_days` (42) through the day before `starts_on`. For Winter 2027 that is 2026-11-23 through 2027-01-03.

## 3. Data model

Phase S1 creates these tables. Scoring in a later phase reads them and does not add a second readings table. `user_id` references `public.profiles`, not `auth.users`. `ratings` is not part of seasons.

```sql
create table public.seasons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  registration_opens date not null,
  starts_on date not null,
  ends_on date not null,
  ldl_finish_window_start date not null,
  ldl_finish_window_end date not null,
  official_results_on date not null,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_on > starts_on),
  check (registration_opens < starts_on),
  check (ldl_finish_window_start <= ldl_finish_window_end),
  check (ldl_finish_window_start <= ends_on and ldl_finish_window_end >= ends_on),
  check (official_results_on > ldl_finish_window_end)
);

create table public.season_entries (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  condition public.focus_condition not null,
  bib_number integer not null check (bib_number > 0),
  personal_goal text,
  starting_mission_ids uuid[] not null default '{}',
  high_ldl_acknowledged_at timestamptz,
  registered_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (season_id, user_id, condition),
  unique (season_id, condition, bib_number)
);

-- public.readings already stores the number. Seasons add nullable columns:
-- source in ('lab', 'home', 'doctor', 'other')
-- ldl_method in ('calculated', 'direct')
-- flagged boolean
-- flag_reason text

create table public.season_readings (
  id uuid primary key default gen_random_uuid(),
  season_entry_id uuid not null references public.season_entries (id) on delete cascade,
  reading_id uuid not null references public.readings (id) on delete cascade,
  role text not null,
  created_at timestamptz not null default now(),
  unique (season_entry_id, role),
  unique (reading_id)
);

create table public.med_events (
  id uuid primary key default gen_random_uuid(),
  season_entry_id uuid not null references public.season_entries (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  created_at timestamptz not null default now(),
  unique (season_entry_id, kind),
  check (kind in ('lipid', 'red_yeast_rice', 'glp1', 'procedure', 'none'))
);

create table public.season_scores (
  id uuid primary key default gen_random_uuid(),
  season_entry_id uuid not null unique references public.season_entries (id) on delete cascade,
  rankable boolean not null,
  score numeric,
  tier text,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table public.rank_snapshots (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete cascade,
  captured_at timestamptz not null default now(),
  ranks jsonb not null default '[]'
);

create table public.leaderboard_visits (
  id uuid primary key default gen_random_uuid(),
  season_id uuid not null references public.seasons (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  visited_at timestamptz not null default now()
);

create table public.season_config (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
```

Phase S1 `season_readings.role` allows `baseline_ldl` and `baseline_triglycerides` only. A later scoring phase adds `finish_ldl` and `finish_triglycerides` the same way: one reading row, one link, no second readings table.

Later phases also record withdrawal on the entry (`withdrawn_reason = 'pregnancy'`) and the optional board filters. S1 does not add those columns and does not seed seasons or runners.

### RLS

Row level security is on for every table above.

- `seasons`: any signed-in member may select. Only an admin may insert or update.
- `season_entries`: a member may select and update only their own row. The update trigger keeps the bib, the user, the season, and the condition from changing.
- `season_readings`, `med_events`, and `season_scores`: a member may select only rows tied to their own entry. Medication answers and personal goals have no policy that exposes them to anyone else.
- `rank_snapshots`: admin select only. Members have no read policy. S1 never writes a snapshot.
- `leaderboard_visits`: a member may select and insert only their own visit. S1 does not record visits.
- `season_config`: any signed-in member may select. Only an admin may write. Registration functions read it as security definer so the check uses the stored draft value.

There is no public board in S1, so no policy returns another member's LDL, triglycerides, meds, or goal.

### Draft config keys

| Key | Draft value | Use |
| --- | --- | --- |
| `ldl_plausible_mg_dl` | min 10, max 400 mg/dL | Block outside this range after the ×38.67 conversion. |
| `ldl_high_mg_dl` | 190 | Acknowledgement required at or above this. |
| `triglycerides_direct_ldl_mg_dl` | 400 | Direct LDL required for baseline and finish, or not rankable. |
| `ldl_baseline_days` | 42 | Window length ending the day before `starts_on`. |
| `ldl_mg_dl_per_mmol` | 38.67 | LDL conversion used only for threshold checks. |
| `triglycerides_mg_dl_per_mmol` | 88.57396 | Existing app conversion so a mmol/L triglyceride can be compared with 400 mg/dL. |
| `ldl_finish_tiers` | elite under 55, optimal under 70, goal under 100 | Stored. S1 does not assign a tier. |
| `ldl_hold_orders` | under 55 → 3, under 70 → 2, under 100 → 1 | Stored. S1 does not score. |
| `outlier_no_meds_pct` | 40 | No-meds drop over this percent is an outlier review. |
| `outlier_any_meds_pct` | 70 | Any-meds drop over this percent is an outlier review. |
| `min_division_size` | 10 | `MIN_DIVISION_SIZE`. |
| `abs_drop_badges` | false | `ABS_DROP_BADGES`. |
| `leaderboard_visibility` | participants | `LEADERBOARD_VISIBILITY`. |
| `home_meter_splits` | true | `HOME_METER_SPLITS`. |
| `require_same_lab` | false | `REQUIRE_SAME_LAB`. |
| `require_accurate_ldl_under_70` | false | `REQUIRE_ACCURATE_LDL_UNDER_70`. |
| `pacer_min_holds` | 2 | `PACER_MIN_HOLDS`. |
| `season_entry_price_cents` | 2900 | `SEASON_ENTRY_PRICE`. |
| `bp_red_flag_single` | 180 / 120 | Single-reading red flag. Not used by a BP flow in S1. |
| `bp_home_average_ack` | 145 / 90 | Home-average acknowledgement. Not used in S1. |
| `bp_finish_tiers` | 120/80, 130/80, 135/85 | Draft finish lines. No holds assigned. Not used in S1. |
| `minimum_age_years` | 18 | Adult-only. |

`bp_systolic_threshold_mmhg` stores 180 and `bp_diastolic_threshold_mmhg` stores 120. Those two keys are the red-flag single reading, the same numbers as `bp_red_flag_single`. They are not the home average and they are not finish tiers.

Numeric fields are read with `season_setting_number` (`value`, or `min` and `max` on the plausible range). Boolean flags and `leaderboard_visibility` are stored on `value` and are not numbers. A later phase reads those from the JSON. `false` must not be treated as missing.

## 4. Med status and boards

Med status is private. The member picks one or more of: a lipid medication (`lipid`), red yeast rice (`red_yeast_rice`), a GLP-1 medication (`glp1`), a procedure (`procedure`), or none of these (`none`). `none` cannot be combined with another choice.

`no_meds` means the only kind is `none`. `any_meds` means any other kind is selected.

Boards, pooled stats, and season reports never show med status, the personal goal, heart history, or another member's readings. Missions done during the season do not change board order.

A pregnancy withdrawal removes that entry from boards and from pooled stats. It is not a penalty and it does not change anyone else's result.

## 5. Readings

Use `public.readings` plus `season_readings`. Do not create a second readings table.

LDL baseline fields: value, unit, date measured, source (`lab`, `home`, `doctor`, `other`), LDL method (`calculated` or `direct`), and triglycerides when the member enters them. The date must fall in the LDL baseline window. A future date is rejected.

Convert LDL mmol/L to mg/dL with `ldl_mg_dl_per_mmol` (38.67) before the plausible-range check, the 190 acknowledgement check, finish tiers, holds, and the percent drop. Store the unit the member entered.

Convert triglycerides mmol/L with `triglycerides_mg_dl_per_mmol` before the 400 mg/dL direct-LDL check.

An LDL at or above 190 sets `readings.flagged` and stores the draft acknowledgement sentence in `flag_reason`.

BP readings, when that flow is built, are home readings in the registration window. The baseline is the 7-day set ending the day before `starts_on`, and that week must sit inside the registration window. The finish is the 7-day average ending `ends_on`. S1 does not collect them.

Suggested LDL splits, when `home_meter_splits` is true, are Week 4, Week 6, and Week 8. Week N starts at `starts_on + 7*(N-1)` days. For Winter 2027 those dates are 2027-01-25, 2027-02-08, and 2027-02-22. Splits are reminders. They are not scores.

`require_same_lab` is false, so baseline and finish may come from different sources and the entry can still be ranked.

`require_accurate_ldl_under_70` is false, so a finish under 70 mg/dL does not by itself require a direct method. The triglycerides rule in section 6c still applies.

## 6. Scoring rules

S1 writes `season_scores.rankable` and leaves `score` and `tier` null. The rules below are what a later phase implements. It reads every cut point from `season_config`. "Under" means strictly less than. "Over" means strictly greater than. An exact tie with a line does not cross it.

Percent drop, in mg/dL after conversion:

`percent_drop = (baseline_mg - finish_mg) / baseline_mg * 100`

A rise is a negative percent drop. A rise is not an outlier under the rules in this section.

### 6a. LDL

Finish tier and hold order use the finish LDL only. Take the first match:

| Finish LDL | Tier | Hold order key | Draft holds |
| --- | --- | --- | --- |
| under 55 | elite | `under55` | 3 |
| under 70 | optimal | `under70` | 2 |
| under 100 | goal | `under100` | 1 |
| 100 or higher | none | — | no listed hold |

Exactly 55 is optimal (holds 2), not elite. Exactly 70 is goal (holds 1), not optimal. Exactly 100 has no listed hold.

Pacer: the entry is pacer-eligible when its hold order is at least `pacer_min_holds` (2). That is a finish under 70. S1 does not show pacers.

Outlier review, before the entry is placed on a board:

- `no_meds` and `percent_drop` over `outlier_no_meds_pct` (40) → outlier review.
- `any_meds` and `percent_drop` over `outlier_any_meds_pct` (70) → outlier review.
- Exactly 40 on no meds, and exactly 70 on any meds, are not outliers.

An outlier stays off the public board and out of pooled stats until an admin clears it. Clearing does not change the tier or the holds.

`abs_drop_badges` is false. Do not award a badge for an absolute mg/dL drop.

Rank order, among entries that have a finish LDL in the finish window, are rankable, are not withdrawn, and are not waiting on outlier review:

1. Hold order descending. A listed hold of 3 ranks ahead of 2, then 1. No listed hold ranks behind 1.
2. Percent drop descending.
3. Bib number ascending, so a remaining tie is stable.

Missions, split reminders, and the personal goal do not change this order.

Hit My Goal is a private badge, not a rank. If the personal goal states a number of mg/dL, the badge is earned when the finish LDL is under that number. The goal text is never shown on a board. If the goal does not state a number, store it and do not guess.

### 6b. BP

Not built in S1. When it is built, read the draft keys. Do not copy the numbers into components.

- Any single reading with systolic ≥ `bp_red_flag_single.systolic` (180) or diastolic ≥ `bp_red_flag_single.diastolic` (120) opens the red-flag screen. The entry cannot start until the member confirms they have seen a doctor. 179 and 119 do not open it.
- A home average with systolic ≥ `bp_home_average_ack.systolic` (145) or diastolic ≥ `bp_home_average_ack.diastolic` (90) requires the tick "my doctor knows about my blood pressure." 144 and 89 do not.
- The finish value is the 7-day average ending `ends_on`.
- Draft finish lines, in the stored order, with no hold orders assigned: 120/80, then 130/80, then 135/85.

BP and LDL are separate entries. A BP result never changes an LDL hold order.

### 6c. Rankable

`season_scores.rankable` is false when either of these is true:

- Baseline or finish triglycerides are ≥ 400 mg/dL and the baseline LDL method or the finish LDL method is not `direct`. The member can still finish. They are not placed on a board.
- The entry is withdrawn, including reason `pregnancy`.

`rankable` stays true when triglycerides are under 400, or when both the baseline and the finish LDL methods are `direct`. A calculated finish under 70 stays rankable while `require_accurate_ldl_under_70` is false, unless the triglycerides rule says otherwise.

Rankable is not the same as "has a finish yet." An entry with no finish reading is not placed. It is not marked unrankable for that reason alone.

Outlier review also keeps an entry off the board. It does not by itself set `rankable` to false. An admin can clear the review and the entry returns, still rankable, with the same holds.

## 7. Divisions

Optional filters are age group (from the date of birth), sex, and heart history. Heart history is opt-in. The screen explains that it is sensitive and is used only to filter a board.

`MIN_DIVISION_SIZE` is `min_division_size` (10). A filtered slice with fewer than 10 entries is not shown as its own division. Those members remain on the open board for that condition. A slice of 10 is a division. A slice of 9 is not.

S1 does not build divisions.

## 8. Leaderboards

`LEADERBOARD_VISIBILITY` is `participants`. A member can open a season's board only when they have an entry in that season. Someone who did not enter cannot see it.

Order is section 6. Each condition has its own board. Cholesterol holds do not rank a blood pressure entry, and the reverse is also true.

`leaderboard_visits` records that a participant opened the board. S1 does not write visits and does not render a board.

## 9. Medals

The LDL medal is the hold order from section 6a: 3, 2, or 1. No listed hold means no LDL finish medal.

`ABS_DROP_BADGES` is false, so there is no medal or badge for the absolute drop in mg/dL.

Hit My Goal is the only goal badge, and it stays private.

Pacer is a label for hold order ≥ `PACER_MIN_HOLDS` (2). It is not an extra medal.

S1 does not award medals.

## 10. Season forum

Each season can have a forum for its participants. It is separate from mission discussion. Medication answers, personal goals, and another member's readings are not posted there by the app.

S1 does not build the forum.

## 11. Season Report

On or after `official_results_on`, the season report summarizes outcomes for that season. Pooled stats include only entries that are rankable, not withdrawn, and not still in outlier review. Pregnancy withdrawals are excluded. Mission completion is not an outcome in the report.

The report is per condition. LDL tiers and holds come from section 6a. BP lines come from section 6b once that flow exists.

S1 does not build the report. `rank_snapshots` stays empty until results are posted.

## 12. Screens and routes

Phase S1:

| Screen | Route |
| --- | --- |
| Season list | `/seasons` |
| Cholesterol registration, one step per screen | `/seasons/[slug]/register` |
| Admin seasons page. Calendar quarters are listed. The form adds a season that is not already there. It does not edit saved dates. | `/admin/seasons` |
| Baseline check | `POST /api/seasons/baseline` |
| Register | `POST /api/seasons/register` |
| Create season | `POST /api/admin/seasons` |

Registration steps, in order: condition, baseline LDL, high-LDL acknowledgement when required, direct-method explanation when required, meds, optional goal, optional missions, confirmation with bib flair.

Later routes, not built: BP registration steps, the participant leaderboard, the forum, medals, and the season report.

## 13. Jobs

S1 has no pg_cron job and does not persist status. `season_phase_on` derives it from the dates whenever it is asked.

Later jobs, using the dates on the season row and the rules in this file:

- Stop new entries at `starts_on`. The register function already does this on write.
- Accept finish LDL readings from `ldl_finish_window_start` through `ldl_finish_window_end`.
- On `official_results_on`, compute section 6, write `rank_snapshots`, and make the season report available.
- The next quarter comes from `ensure_calendar_seasons` when a season screen loads. There is no pg_cron job. Do not overwrite a season row that already exists.

## 14. Test cases

These runners are assertions. They are not seeded, and they are not real people. The season under test is the Winter 2027 timeline in section 1. Every threshold is the draft `season_config` value. "Under" and "over" match section 6.

| Runner | Setup | Expected |
| --- | --- | --- |
| lipidlou | Age 18 or older, not pregnant, meds `none`, baseline LDL 160 mg/dL on 2026-12-01, method calculated, triglycerides 150 mg/dL, finish LDL 80 mg/dL inside 2027-03-22 to 2027-04-18. Missions completed: all of them, then none. | Baseline date is inside 2026-11-23 to 2027-01-03. 160 is inside 10–400 and below 190, so no doctor screen. Finish 80 is goal, hold order 1, not pacer. Percent drop is 50. No-meds drop over 40 is an outlier review, so lipidlou stays off the board until cleared. Completing every mission or none leaves the same hold order. |
| highline | Same window, LDL 190 mg/dL, and a second attempt at 189. | 190 must acknowledge "Check with your doctor first." before continuing. 189 does not open that screen. |
| lowedge | LDL 10 mg/dL, then 9.99. | 10 is allowed. 9.99 is blocked with "Double-check this number." |
| highedge | LDL 400 mg/dL, then 400.01. | 400 is allowed. 400.01 is blocked with "Double-check this number." |
| mmol | LDL 5 mmol/L on a date inside the baseline window. | 5 × 38.67 = 193.35 mg/dL. That is inside 10–400 and at or above 190, so the doctor screen is required. The stored unit stays mmol/L. |
| earlylab | LDL 160 mg/dL on 2026-11-22. | Rejected. The baseline window starts 2026-11-23. Work before the window does not count. |
| tgdirect | Triglycerides 400 mg/dL, LDL method calculated. A second entry at 399.99, method calculated. A third with triglycerides 400 and direct LDL on both baseline and finish. | 400 with a calculated method can register and can finish, and `rankable` is false until both baseline and finish methods are direct. 399.99 calculated stays rankable. 400 with direct on both stays rankable. |
| nomeds | Meds `none`, baseline 200, finish 120. | Drop is 40, which is not over 40, so not an outlier. Finish 120 is not under 100, so no listed hold. |
| nomedsout | Meds `none`, baseline 200, finish 119. | Drop is 40.5, which is over 40, so outlier review. |
| anymeds | Meds include `lipid`, baseline 200, finish 60. | Drop is 70, which is not over 70, so not an any-meds outlier. Finish 60 is under 70 and not under 55, so optimal, holds 2, pacer-eligible. |
| anymedsout | Meds include `lipid`, baseline 200, finish 50. | Drop is 75, which is over 70, so outlier review. Finish 50 would be elite, holds 3, and still stays off the board until the review is cleared. |
| exact55 | Finish LDL 55. | Not under 55. Optimal, holds 2. |
| exact70 | Finish LDL 70. | Not under 70. Goal, holds 1. Not pacer. |
| exact100 | Finish LDL 100. | Not under 100. No listed hold. Ranks behind every listed hold. |
| otherlab | Baseline source lab A, finish source lab B, `require_same_lab` false. | Still rankable. |
| calculated70 | Finish 60 mg/dL, method calculated, triglycerides under 400, `require_accurate_ldl_under_70` false. | Elite, holds 3, rankable. The under-70 line does not force a direct method. |
| goalbadge | Personal goal text "my doctor wants me under 70", finish 68. The goal is not rendered on any shared screen. | Hit My Goal badge is earned in private. Hold order is still optimal (2) from section 6a, not from the goal. |
| nodropbadge | Absolute drop of 40 mg/dL, `abs_drop_badges` false. | No absolute-drop badge. |
| pregnant | Reports pregnancy after registering. | Withdrawn, reason pregnancy, no penalty. Excluded from boards and pooled stats. |
| late | Submits registration on 2027-01-04. | Rejected. Registration closes at `starts_on`. |
| smalldiv | A filtered division with 9 entries, and another with 10. | 9 is not a division. 10 is. |
| me | Has a Winter 2027 entry. A second member has no entry. `leaderboard_visibility` is `participants`. | me can open that season's board. The member with no entry cannot. |

Additional assertions:

- Week 4 of Winter 2027 starts on 2027-01-25, week 6 on 2027-02-08, and week 8 on 2027-02-22, from `starts_on + 7*(N-1)`.
- Status on 2026-12-06 is upcoming. On 2026-12-07 and on 2027-01-03 it is registration. On 2027-01-04 and on 2027-04-04 it is active. On 2027-04-05 and on 2027-04-18 it is finishing. On 2027-04-19 it is final.
- The finish window is open on 2027-03-22 while status is still active, and a finish LDL that day counts.
- BP single reading 180 systolic or 120 diastolic blocks the start until the member confirms they have seen a doctor. 179 and 119 do not. This assertion waits for the BP flow. S1 does not run it.
- BP home average 145 systolic or 90 diastolic requires the tick "my doctor knows about my blood pressure." 144 and 89 do not. This assertion waits for the BP flow.
- `SEASON_ENTRY_PRICE` is 2900 cents. Pro, and a gift that includes Pro, do not pay it. A free member would pay it when Stripe is connected. S1 does not charge.
- No runner in this table is inserted into the database.

## 15. Build phases

S1 registration is in the app, and calendar-quarter seasons are added by the later migration. Do not start S2–S6 from this file until that phase is requested. Do not seed runners or lab results.

| Phase | Builds | Does not build |
| --- | --- | --- |
| S1 | Tables, RLS, draft `season_config`, admin-typed dates, cholesterol registration, bib, private meds, the 190 acknowledgement, the 10–400 block, and the triglycerides rankable flag. | Scoring, tiers, holds, leaderboards, divisions, medals, forum, report, email, pg_cron, Stripe charge, BP registration. |
| S2 | BP registration from section 5 and section 6b, still reading draft config. | LDL scoring. |
| S3 | Finish readings and section 6 scoring. `score` and `tier` get written here. | The public board. |
| S4 | Divisions and participant leaderboards. | Medals and the report. |
| S5 | Medals, Hit My Goal, the forum, and home-meter splits when `home_meter_splits` is true. | Official results. |
| S6 | Stripe at `season_entry_price_cents`, the jobs in section 13, `rank_snapshots`, and the season report. | Overwriting a season that is already saved. Calendar quarters are created by the calendar migration. |

## 16. Open decisions

These are the settled draft defaults. They live in `season_config` with `draft` and `needsReview` set. They are not approved medicine.

| Key | Value |
| --- | --- |
| ABS_DROP_BADGES | false |
| LEADERBOARD_VISIBILITY | participants |
| HOME_METER_SPLITS | true |
| REQUIRE_SAME_LAB | false |
| REQUIRE_ACCURATE_LDL_UNDER_70 | false |
| PACER_MIN_HOLDS | 2 |
| SEASON_ENTRY_PRICE | 2900 |
| MIN_DIVISION_SIZE | 10 |
| OUTLIER | 40/70 |

`OUTLIER` 40/70 means `outlier_no_meds_pct` 40 and `outlier_any_meds_pct` 70. A drop over that percent is the outlier review in section 6a. Exactly 40 or exactly 70 is not over.

## Database files

Paste each whole migration into the testing project (id starts with mwxc and ends with kiyv). If the editor shows [1 line collapsed], click the arrow beside the line numbers so the script opens. Click Run with nothing highlighted.

S1 creates the tables and the draft `season_config` rows. Re-running S1 still refreshes those `season_config` rows. Do not re-run it if those keys have been edited.

Calendar seasons are the later file. Re-running it does not change `season_config` and does not overwrite season dates that are already saved.

[20261127170000_seasons_s1.sql](../supabase/migrations/20261127170000_seasons_s1.sql)

[20261130190000_calendar_seasons.sql](../supabase/migrations/20261130190000_calendar_seasons.sql)

[20261204080000_seasons_full.sql](../supabase/migrations/20261204080000_seasons_full.sql) needs `20261204040000_apob_readings.sql` first. It is safe to re-run. Its `season_config` inserts never overwrite edited keys. The first run moves calendar seasons that still have the old default dates onto the 12-week dates below.

## Addendum, December 2026

These decisions replace the matching parts of the sections above.

- **Length.** A season starts on the first day of a calendar quarter and runs 12 weeks (84 days). Winter 2027 runs January 1 to March 25. Registration opens 28 days before the start and closes when the season starts.
- **Retest window.** It runs from 13 days before the season ends through the last day of the quarter (March 12 to March 31 for Winter 2027). A linked finish lab counts. Otherwise the latest reading of the same marker inside the window counts automatically. Official results post on the first day of the next quarter.
- **Conditions.** A member can enter blood pressure, cholesterol, or both. Each condition gets its own entry, bib number and board.
- **Cholesterol marker.** The member picks LDL or ApoB at sign-up and finishes with the same marker. ApoB is entered in mg/dL only. ApoB finish tiers are in `apob_finish_tiers`.
- **Blood pressure.** The starting number is the average of home readings in the 7 days before the start. The final number is the average of the last 7 days of the season. Each needs readings on at least `bp_min_reading_days` different days. Sign-up asks for a recent reading. A very high one needs the member to confirm a doctor visit, and a high one needs the member to confirm their doctor knows (`copy_bp_red_flag`, `copy_bp_doctor_knows`).
- **Cohorts.** People are grouped by their starting number, using the bands in `cholesterol_cohorts` and `bp_cohorts`. A cohort gets its own board once it has `min_division_size` entries.
- **Ranking.** Reaching a finish target ranks first, then percent drop. Before the retest window, the latest reading shows live standings.
- **Awards.** Biggest blood pressure drop and biggest cholesterol drop, for the whole season and for each cohort. They rank by percent so nobody's numbers are shown.
- **Season Proof points.** The Proof Board score counting only activity between the season start and end, filterable by cohort.
- **Reminders.** The hourly cron emails when the starting BP week opens, when the season starts, when the retest window opens, about 4 days before it closes (both skipped once a finish lab is in), when the final BP week opens, and when results post. Each email is sent once per entry (`season_notice_sends`). The season page and dashboard show the same dates.
- **Routes.** `/seasons/[slug]` shows the member's entries, the finish form during the retest window, the timeline, and the boards. `/admin/seasons` shows entry counts and cholesterol drops that need an outlier check.
- **Leaving.** Before official results, a member can leave. That deletes their entries for that season, including the bib, the linked season labs, and the private medication answers. Readings in the personal log stay. They can sign up again while registration is open. `leave_season` is in `20261206163500_leave_season.sql`.
