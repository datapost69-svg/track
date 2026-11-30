# Roadmap

## Current features

Everything listed here has been checked on Linux. That means unit tests (142 passing in 15 files) and real screenshots from the running app (`screenshots/`), including the packaged build in screenshot mode. The Windows zip and portable exe build, but they haven't been run on real Windows.

- Local SQLite (sql.js), with versioned migrations (v1–v4) and atomic saves.
- Independent per-track progression engine, kept in the background:
  - Per-track thresholds; completed days don't need to be consecutive.
  - Confirm-before-advance, hold and step-back, dated changes.
  - Thresholds are editable under Settings → Progression.
- Tracks: Nutrition, Fitness, Sexual, Lifestyle, plus custom tracks.
- Generators:
  - Meal plan with extra food, slow reduction, pause, a hidden 7-day balancer (`balancer_log`) and a mandatory calorie floor (default 1500, hard minimum 1200).
  - Phase-scaled fitness sessions.
  - Lifestyle routines.
  - Generic sessions for the sexual and custom tracks.
- Plans are saved per date and can be regenerated per track. No entry repeats from the previous day when an alternative exists.
- Item checklist: items have enable/disable and remove, plus an optional size and unit. Every generated item carries a track and sub-category tag.
- ⋯ menu on each item → Not currently available → Remove / Change (same track and sub-category) / Mark library item unavailable. Remove and Change offer an **undo toast**.
- **Net calories:**
  - Meals add; exercises subtract their editable burn; manual activity can be entered as steps or kcal.
  - Reduction and the balancer use net, and ignore days with no food logged.
- **Insights** (uPlot, bundled):
  - Weight/goal and measurements.
  - Calories, steps, sleep and reps.
  - Session duration and size per category.
  - Completion % and not-comfortable flags.
  - Custom metrics.
- **Week:** 8-week grid with current and best streak per track.
- One-line reasons on items, with no phase wording.
- Sexual logging: Complete, optional typed duration and size, notes, and an unticked "Completed, not comfortable" box with an editable comfort-hold/step-back rule. There's no timer and no rating.
- Body log (weight, measurements, photos) and History.
- **Redesign:**
  - Themes: Crimson (default), Rose, Lilac and Night.
- **Games tab** (sexual track only): Library → Sexual → Games, shown by default, hidden from Settings. Modes stay off and unscheduled and never appear on Today. A completed optional session can feed a sexual-track completion day and category progress, within the two-days-per-week and one-third-of-threshold caps, and never becomes required. BPM player (Web Audio, mute, visual-only pulse, tap tempo, runs until you stop, Keep the Beat per-beat window), hold stopwatch with personal best, mandatory rest between holds, and the game-modes stop rule, six modes with 7 levels, and local achievement chips and events. Today/Week auto-emit weekly_plan_completed and sexual_rest_rule_met_week from existing plan and session data.
  - Bundled Fraunces and DM Sans fonts.
  - Grain, gradients, pills, track icons and colours, micro-animations.
  - Personalised header, illustrated empty states.
- **Offline lock:**
  - Strict CSP.
  - The main process cancels non-local requests; Chromium background networking is off.
  - Verified 0 blocked requests at runtime, plus a static scan, plus a launch check (net log, TCP poll, and on Linux a strace of connect/send).

- **Programme content import** (pass 3): 13 vendored content files (skincare, haircare, body hair, posture/gait, voice, soft-physique fitness, meals, style, decor, sexual-wellness basics, questionnaire, goals) parsed from their fenced JSON blocks and validated (85 items, 125 tasks, 22 meals, 10 goal templates). Content levels map to the background phases. Frequencies, branches, locks, gates and a daily-minutes budget with carry-over.
- **How-to for every task:** steps, why, common mistakes, safety note and sources, from Today and the Library.
- **Setup questionnaire** (29 questions + mapping) replaces the old first-run setup: conditional steps, items owned, hair goal, goals, review. Re-runnable from Settings.
- **Hair goal presets:** 8 presets as data, the wolf cut / shag mullet featured as the reference look; growth stages, what to ask at each trim, styling, products, trim interval, suitability notes, estimate from your logged lengths.
- **Goals page** and a compact **long-term row at the bottom of Today**: templates or custom goals; checklist, number or photo progress; automatic milestones where measurable; goal tasks pulled into the timeline.
- **Wardrobe:** pieces, daily outfit from the style formulas, reshuffle, saved looks, next-buy rules with your own price tiers (no shop links).
- **Compare:** then/now photos per body area or goal; photo tagging in Body log.
- **Your sexual library import:** verbatim, deterministic parser (20 entries, 6 equipment items in your file), progression → unlock level, gear → items (optional gear doesn't gate), safety notes on Anal / Prostate / toy entries, earlier duplicate seeds removed, re-import from Settings.
- **Fitness pairing:** matching warm-up block earlier the same day; hip-gated entries (hips at intensity 5, or `Hip Gate: yes`) wait for a set number of hip-mobility sessions (default 10).
- **Warmer Today** (dashboard feedback): hero header with a net-calorie ring, + Food / + Activity / Sleep quick-add pills, timeline as the hero with an hour rail, soft tinted rounded blocks with icons and soft blocked bands, varied card shapes, decorative blobs. Before/after: `screenshots/before/today-pass2.png` → `screenshots/today.png`.
- **Sexual wellness/training as a core track** (pass 4): no hide/Show setting or special-casing; sexual blocks render like every other track and appear in the week plan, insights, goals, why-tooltips, how-tos and the library; custom goals can link sexual library entries.
- **Why tooltips** (pass 4): an *i* on every scheduled item, the calorie ring and goal milestones; 1–3 neutral sentences from item data, goal links and engine state; Settings → Appearance toggle, on by default. Screenshots: `today-why-target.png`, `today-why-meal.png`, `today-why-exercise.png`.
- **One fitness session a day** (pass 4): weekly sessions spread over the week (Week page "This week's sessions", `week.png`); the daily-minutes budget now covers fitness and sexual sessions too (shorter swap or skip; only safety items exceed it).
- **Setup estimate** (pass 4): *Enter it* or *Estimate* (Mifflin–St Jeor TDEE minus a deficit, clamped to the required floor). Screenshot: `setup-estimate.png`.
- **Today polish** (pass 4): "In use today" collapses to a count with expand.
- **Fitness pairing both ways** (pass 4): the library entry lists its warm-up; the warm-up names its session.
- **Private library not bundled** (pass 4): imported at runtime (setup step or Settings) into the local DB only; `scripts/check-private.mjs` runs on every build and fails if the text is in `dist/`, `dist-electron/` or `release/`.
- **Blocked-time types** (pass 4): Standard (meals allowed inside, no exercise of any kind) or Hard (nothing inside); overnight blocks split at midnight; blank/invalid times fall back; migration to Standard.
- **Timeline windows and chunks** (pass 4): meals and routines stay in their part of the day or go to Unscheduled; long routines split into ≤30-minute chunks; paired warm-up and session placed or dropped together; moving a session moves its warm-up and respects blocks.
- **Anytime meals** (pass 4): per-user setting; counted and tickable, listed under Anytime.
- **Swap and floor** (pass 4): same-track, same-sub-category swaps for every track (programme as the lifestyle sub-category), closest-kcal meal swaps that never reuse a meal already removed or swapped out that day, top-up to the floor after a meal swap/removal.
- **Setup safeguards** (pass 4): body-field validation with errors, goal weight ≥ BMI 18.5 for the height (setup, Settings, service), eating-disorder "yes" also stops balancer cuts, goal direction (increase/decrease).
- **Allergens** (batch 3): UK 14 + coconut as fixed options plus free text matched as whole words; every meal carries structured allergens; peanut and tree nuts stay separate.
- **Missing equipment named** (batch 3): with nothing ticked in *What you have*, Today says which item a session needs instead of "No session planned". The sexual track does the same for built-in tasks when there is no library (or no items), instead of a bare "Nothing planned today."
- **Starting looks** (pass 5): five looks, overrides per field (including edits made during setup), section chips with reset (Undo toast survives the Look card refresh), readable Show changes, and switch (keep or fresh). Each look's two alternate hairstyles are marked on the Hair goal step.
- **Body hair routine** (pass 5): Simple/Advanced, per-area interval taps only, merged same-method cards, cream patch test, and a non-blocking "follow the label and patch-test before every use" line on the cream task.
- **Recommendations** (pass 5): filters, the one you use (item names do not repeat the brand), offers per shop, compare, low-stock line, shop and tutorial Open/Copy link through one checked main-process handler.
- **Makeup look days** (pass 5): makeup tasks only on days you choose.
- **Today timeline:** wake/sleep, per-track slots, recurring blocked times, overlap-free placement, drag or time picker, unscheduled list.

## Confirmed planned

Nothing else is confirmed yet. Ideas live under *Potential features* in the README.

Known gaps:

- Not tested on real Windows; no app icon; the build is unsigned.
- The budget uses a sexual session's base duration, not the progression-scaled one.
- Timeline blocks can't be resized.
- No per-meal Anytime toggle in the UI yet.
- A look's makeup level isn't applied yet: makeup tasks follow the lifestyle phase like other programmes.
- Selecting a product doesn't yet tick its matching item under Items.
- The Recommendations "Body" category and the stale-price setting (fixed at 60 days) have no Settings control yet.
