# Built-in programme content: schema (v1)

Content only, no code. One markdown file per area. Prose is for humans; the app parses only the fenced ```json blocks. Every json block is valid JSON (no comments, no trailing commas) and starts with a `"block"` key naming its type.

## Block types

| `block` | Purpose | Occurs |
|---|---|---|
| `programme` | File metadata | 1 per file |
| `items` | Library items this file needs | 1 per file (may be empty) |
| `levels` | Progressive levels with their tasks | 1 per programme (some files have several, e.g. `skincare`) |
| `table` | Lookup data (meals, rules, mappings, timers, milestones) | 0–n |
| `sources` | Source list referenced by `src` ids | 1 per file |

### `programme`
```
{ "block": "programme", "id": "skincare", "track": "lifestyle", "title": "...",
  "branch_key": "skin_type", "branches": ["dry", "oily", ...] }
```
`track` is one of the spec's tracks: `nutrition`, `fitness`, `sexual`, `lifestyle`. `branch_key` (optional) names the questionnaire answer that filters tasks (see `applies_to`).

### `items`
```
{ "block": "items", "items": [
  { "id": "skin.cleanser_gentle", "name": "Gentle cleanser", "category": "skincare",
    "track": "lifestyle", "min_phase": 1, "optional": false, "notes": "..." } ] }
```
`min_phase` is the spec's "lowest phase supported" tag. Item ids are globally unique and prefixed by area (`skin.`, `hair.`, `bh.`, `pg.`, `voice.`, `fit.`, `meal.`, `style.`, `decor.`, `sw.`). Generators use only items the user has marked available.

### `levels`
```
{ "block": "levels", "programme": "skincare", "levels": [
  { "level": 1, "name": "Base",
    "entry": { "track": "lifestyle", "phase": 1, "default_logged_days": 0 },
    "tasks": [ <task>, ... ] } ] }
```
- `level` maps 1:1 to the track phase (level N is available when the track is at phase >= N). `default_logged_days` is the cumulative successful logged days for that track at which the phase starts **by default**; the user's per-track threshold settings override it (spec: thresholds are per-track and user-adjustable).
- Default thresholds used everywhere: phase 1 = 0, phase 2 = 14, phase 3 = 42, phase 4 = 84, phase 5 = 140 logged days. Same numbers for every track so the engine has one default table.
- A level **adds to or replaces** earlier tasks: a task with `"replaces": "<task id>"` removes that id from the active set; otherwise tasks from lower levels stay active.

### Task
```
{ "id": "skin.l1.cleanse_pm", "title": "Cleanse (evening)",
  "frequency": { "type": "daily", "times": 1, "slot": "pm" },
  "minutes": 2, "items": ["skin.cleanser_gentle"], "applies_to": { "skin_type": ["all"] },
  "how_to": ["step", "step"], "why": "1–2 lines", "mistakes": ["...", "..."],
  "safety": "optional stop rule", "requires": ["optional gate flags"], "src": ["S1"] }
```
- `frequency.type`: `daily` (`times`) | `times_per_week` (`times`) | `every_n_days` (`n`) | `once` (setup task) | `once_per_new_item` (`duration_days`; runs when an item first becomes available, e.g. patch tests) | `per_cycle` (`table`, e.g. `bodyhair.methods:shave`) | `by_branch` (`table` keyed by the branch answer) | `with_task` (`task`: same day as that task) | `after_any` (`tasks`: after any of them is logged) | `event` (`on`: `fitness_session_logged`, `sexual_session_logged`) | `generator` (`table` of templates) | `project` (`table` of multi-step projects) | `rule` (a constraint, not a checklist item).
- `slot` (optional): `am` | `pm` | `any`.
- `minutes`: estimate for scheduling the daily view.
- `items`: required item ids (all must be available). `items_any` (optional): at least one of these must be available.
- `applies_to`: questionnaire filters; `["all"]` means no filter. Keys used: `skin_type`, `hair_type`, `length_goal`, `bh_method`, `style_direction`, `decor_style`, `fitness_limits`.
- `requires`: gate flags the app sets from logs, e.g. `patch_test_passed:skin.retinoid_low` (a patch-test task completed with no reaction logged). Generators skip a task whose gate is unmet.
- `safety`: shown as a plain line on the task card. No motivational copy anywhere.
- `src`: ids from the file's `sources` block.
- Optional `exercises` (fitness only): `[{"name","dose","notes"}]` for the session generator to rotate.

### `table`
`{ "block": "table", "id": "...", "columns": [...], "rows": [[...], ...] }` or `{ "block": "table", "id": "...", "rows": [ {object}, ... ] }`. Each file documents its own tables directly above the block.

## Cross-file rules
- Nutrition: the user-set calorie floor (questionnaire `q.cal_floor`, required, never suggested by the app) binds every meal-plan, balancer and reduction step. See `meals.md`.
- Sexual track: built-in content is limited to non-explicit wellness (`sexual-wellness.md`). Everything else on that track comes from user-authored protocol cards (IDEAS.md item 8).
- All numeric nutrition values are estimates (`"estimate": true`).
- Medical, hormone, medication and pain questions are referred to professionals; the content does not advise on them.

## Files
skincare.md, haircare.md, body-hair.md, posture-gait.md, voice.md, fitness.md, meals.md, style.md, decor.md, sexual-wellness.md, questionnaire.md, goals.md.

## Validation
All json blocks parse; every task item id exists in some file's `items`; every `replaces`, `with_task` and goal `pulls_tasks` id exists; every `src` resolves. Totals: 85 items, 125 tasks, 22 meals, 10 goal templates. The files are generated from the Python sources in `../content-src/` (`python3 <file>.py` from that folder rewrites one file); edit either, but regenerate to keep the JSON valid.

## v1.1 additions (recommendations, presets, optional modules)

New files: `skincare-products.md`, `hair-tutorials.md`, `makeup.md` (optional module), `body-goals.md`. Regenerate with `python3 skincare_products.py`, `hair_tutorials.py`, `makeup.py`, `body_goals.py`; `python3 verify.py` re-checks JSON, cross-references and URLs (writes `content-src/data/urlcheck_2026-11-20.json`).

### `products`
`{ "block": "products", "products": [Product, ...] }`. Product fields: `id`, `name`, `brand`, `category`, `tier` (budget|mid|premium), `region` ("UK"), `key_ingredients`, `actives` ([{name, pct|null}]), `skin_types` (skincare only), `why`, `texture`, `cautions`, `size_ml_or_g`, `size_unit`, `fragrance_free` (true|false|"unknown", from INCI), `fragrance_free_basis`, `spf`, `pa_rating`, `non_comedogenic` / `vegan` (true only if the page states it, else null), `links_tasks`, `last_checked`, plus:
- `offers`: one per shop, `[{ retailer, url, price_gbp, size, price_per_ml, last_checked, verified, price_verified, verified_via, availability? }]`.
  - `verified`: the page loaded on `last_checked` (curl HTTP 200, or WebFetch for bot-gated shops such as Amazon UK and Superdrug).
  - `price_verified`: the price was read on that page.
  - Offers found only in search results (e.g. Boots, which is bot-gated) are kept with both flags false, and `price_gbp` may be null.
  - `availability`: copied from the page when it says out of stock or no longer sold online.
- `price_gbp_from` / `price_per_ml_from`: the lowest verified offer price, for list views. The comparison screen should use `offers`.
- Prices are snapshots. Show "≈ £x, checked <date>" and flag them as stale after an app-default number of days.
- v1.1 migration: the old top-level `retailer`, `url`, `url_verified`, `price_gbp_approx` and `price_per_ml` moved into `offers[]`.

### `user_selection`
Spec for "the one I use": key = category (or task id), value = `{ product_id | custom_product{name,brand,category,notes}, since, replace_after_days }`. A task whose `links_tasks` matches shows the selected product. Selecting a product does not bypass the patch-test gate.

### `presets`
`{ "block": "presets", "kind"?: "body_look"|"body_goal", "presets": [...] }`.
- Hair preset: `id` (`hair.preset.*`), `name`, `length_goal`, `hair_types`, `ask_stylist` [..], `styling_steps` [..], `tutorials` [Tutorial], `products` [product ids], `links_tasks`.
- Body preset: `id` (`body.*`), `title`, `description`, `metrics` [{id,label,unit,how_to_measure,target_default,target_basis,user_adjustable}], `bmi_constraint` (min 18.5), `calorie_floor` (always references `q.cal_floor`), `fitness_emphasis` (weights by key, see `body.emphasis_keys`), `nutrition`, `timelines` [{text,basis}], `links_tasks`, `milestones`, `notes`. `target_basis: "app default"` means unsourced.

### Tutorial object
`{ title, creator, length ("m:ss"), covers, url, platform, last_checked, url_verified, tags? }`. Titles/creators/lengths copied from the fetched listing.

### `custom_goal_schema`
Fields: `id`, `title`, `metric`, `target`, `unit`, `baseline`, `target_date`, `linked_tracks`, `linked_tasks`, `milestones`, plus `validation` rules (BMI floor 18.5, calorie floor clamp, no spot-reduction links, pace flag).

### Optional modules
`programme` may carry `optional: true`, `enabled_when` ({goals_any:[...], or_questionnaire:{...}}) and `hidden_otherwise: true`. Makeup is the first; it needs the option "makeup" added to `q.lifestyle_areas`.

### New frequency type
`{ "type": "with_look" }`: shown only on days the user opts into a makeup look.

### Body-hair maintenance (`body-hair-maintenance.md`, generator `bodyhair_maintenance.py`)
- `table` `bodyhair.matrix`: one row per area × method (7 × 6). Fields: `default_interval_days`, `interval_control` {min,max,step}, `interval_basis`, `src`, `suitable` (true | "bikini_line_only"), `needs_help_or_tool`, `notes`.
- `table` `bodyhair.methods`: per method `prep`, `steps`, `aftercare`, `prevent`, `tasks`, `src`.
- `presets` (kind `body_hair`): `areas` {area: {goal, method, interval_days}}. `suggested_for_body_presets` links to body-goals.md, and body presets carry `suggested_bodyhair_preset` back. These are suggestions only.
- New block type `config_schema` (`bodyhair.config`): per area `{goal, method, interval_days, last_done}` plus scheduler rules. Due = last_done + interval_days. The interval changes only through the user's More often / Less often controls, by `step` within min/max.
- Reused body-hair.md task ids (no new task ids): bh.l1.trim, bh.l1.shave, bh.l1.blade_log, bh.l1.aftercare, bh.l2.exfoliate, bh.l2.ingrown_check, bh.l2.direction_map, bh.l3.patch, bh.l3.depilatory, bh.l3.wax, bh.l3.epilate. The scheduler instantiates them per area.

### Shop links
Offer `url`s are plain data. The UI may open them externally or offer copy-only; nothing in the content depends on which.

### Aesthetic presets (`aesthetic-presets.md`, generator `aesthetic_presets.py`)
- New block `bundles`: `aes.classic_femboy`, `aes.soft_femboy`, `aes.twink` and `aes.androgynous_bisexual` are easy starts that fill every area. Id changes (v1.2): old `aes.soft_femboy` → `aes.classic_femboy` (the id `aes.soft_femboy` now holds a new, softer bundle), `aes.slim_twink` → `aes.twink`, `aes.lean_androgynous` → `aes.androgynous_bisexual`, `aes.dancer` removed. Mapping is in `bundles.preset_id_changes`. `aes.custom` fills nothing. Nothing is hidden; every area keeps its full options.
- Each bundle has:
  - `summary`: one neutral line for the picker card (`aes.custom` has one too)
  - `lifestyle` {programmes: [{programme, on, start_level}], voice {on, goal, start_level}, slot_preferences {am, pm: task ids}}. Frequencies stay on the tasks; slot preferences apply only to tasks whose slot is `any`.
  - `body` {look_preset, goal_presets, goal_templates, safety}
  - `sexual` {programme, on, start_level, tasks_on, goal, unlock_later, pairing {fitness, mobility, rule}}. Wellness task ids only.
  - `fitness_emphasis` (copied from the body preset)
  - `body_hair.preset`
  - `skincare` {branch, product_defaults_by_skin_type: {skin_type: {category: {default, alternatives}}}}. Budget tier first; actives are never defaults.
  - `hair` {default, alternates}
  - `makeup` {enabled, goal, level}
  - `style` {direction, silhouette, palette, palette_alt, outfits, next_buy_order}
  - `decor` {optional, style}
- Table rows are referenced as `{table, key}`, where the key is the row's first column (or `skin_type` for `skincare.branches`).
- New block `overrides_schema`: records are `{area, field (dot path), value, set_at}`, one per (area, field). Effective config = bundle + overrides; the bundle itself is never edited.
- Overrides `area` may also be `lifestyle` or `sexual`.
- Body-goal look presets (v1.2): `body.classic_femboy` (new id, holds the old `body.soft_femboy` content), `body.soft_femboy` (new content: maintenance energy, mobility-led), `body.slim_twink` (title now "Twink (slim)"), `body.lean_androgynous`; `body.flexible_dancer` removed (`body.goal.splits` remains as a goal preset).
- Style directions (v1.2): `androgynous`, `classic_femboy` (was `femboy`), `soft_femboy` (new), `twink`; `dancer` removed. Palettes: `studio_soft` reassigned to soft_femboy (muted pastel), `bold_accent` new (androgynous). Outfits f11–f13 reassigned to soft_femboy; f14–f15 (androgynous) and f16 (twink) new. `q.style_direction` options match.
- Body-hair setup has its own `views`: simple (preset only) and advanced (per-area rows), set in `bodyhair.config`. There is no global simple setup.

### Swap alternatives (`swap-alternatives.md`, generator `swap_alternatives.py`)
- `swap.task_groups`: task → swap_group, covering every recurring Lifestyle and Sexual-wellness task.
- New block `swap_groups`: members plus `alternates`, which are tasks with `frequency: {type: "swap_only"}`, `programme`, `swap_group` and `level`.
- `swap.no_swap`: one-off, rule, hygiene and safety tasks, which are remove-only.
- `swap.engine_notes`: the five engine changes needed to use this.

### Meals: allergens and coverage (v1.2, `meals.md`, generator `meals.py`)
- Each `meals.library` row now has `allergens`: a subset of `allergen_classes` (gluten, dairy, tree_nut, peanut, egg, soy, sesame, coconut, fish, crustacean). Tagging is conservative: oats count as gluten, pesto as dairy + tree_nut, and soy sauce as gluten + soy.
- Ingredient `food` strings carry plain allergen words in brackets, e.g. `wm bread (wheat, gluten)`, `almonds (tree nuts, nuts)`, `skyr (milk, dairy, lactose)`, `peanut butter (peanut)`. This lets the app's current free-text filter (`mealAllowed`: a substring match on the name and ingredient foods) catch them. Diet tags are unchanged: `omnivore | pescatarian | vegetarian | vegan`.
- `verify.py` fails if any diet × allergy filter (none, gluten, dairy, tree nut, peanut, tree nut + peanut), vegan + tree nut + peanut + gluten, or vegetarian + dairy + gluten has fewer than 3 phase-1 meals in any slot.
