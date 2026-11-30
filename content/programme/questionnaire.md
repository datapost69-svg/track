# Setup questionnaire

Run at first launch; every answer editable later in Settings. Question ids are referenced by other files. Only `q.time_per_day`, `q.tracks_on`, `q.lifestyle_areas`, `q.cal_floor` and `q.cal_target` are required; the calorie floor is always entered by the user and never suggested.

```json
{
  "block": "programme",
  "id": "questionnaire",
  "track": "all",
  "title": "Setup questionnaire"
}
```

## Questions

```json
{
  "block": "table",
  "id": "questionnaire.questions",
  "rows": [
    {
      "id": "q.time_per_day",
      "text": "Minutes available per day for all tracks combined",
      "type": "number",
      "required": true,
      "maps_to": "daily_minutes_budget"
    },
    {
      "id": "q.tracks_on",
      "text": "Which tracks to use",
      "type": "multi",
      "options": [
        "nutrition",
        "fitness",
        "sexual",
        "lifestyle"
      ],
      "required": true,
      "maps_to": "enabled_tracks"
    },
    {
      "id": "q.lifestyle_areas",
      "text": "Lifestyle areas to include",
      "type": "multi",
      "options": [
        "skincare",
        "haircare",
        "body-hair",
        "posture-gait",
        "voice",
        "style",
        "decor"
      ],
      "required": true,
      "maps_to": "enabled_programmes"
    },
    {
      "id": "q.skin_type",
      "text": "Skin type",
      "type": "single",
      "options": [
        "dry",
        "oily",
        "combination",
        "sensitive",
        "normal",
        "not_sure"
      ],
      "required": false,
      "maps_to": "skincare.branch",
      "note": "App heuristic, not a clinical test. not_sure: wash, wait 30 min with nothing applied; tight all over = dry, shiny all over = oily, shiny T-zone only = combination, stings/reddens with products = sensitive, none = normal."
    },
    {
      "id": "q.skin_concerns",
      "text": "Skin concerns",
      "type": "multi",
      "options": [
        "breakouts",
        "dark_spots",
        "texture",
        "dryness",
        "redness",
        "none"
      ],
      "required": false,
      "maps_to": "skincare.active_choice"
    },
    {
      "id": "q.skin_conditions",
      "text": "Diagnosed skin condition (eczema, rosacea, etc.) or pregnancy",
      "type": "bool",
      "required": false,
      "maps_to": "skincare.actives_lock"
    },
    {
      "id": "q.hair_type",
      "text": "Hair type",
      "type": "single",
      "options": [
        "straight",
        "wavy",
        "curly",
        "coily"
      ],
      "required": false,
      "maps_to": "haircare.branch"
    },
    {
      "id": "q.hair_length_cm",
      "text": "Current length (cm, front section from crown)",
      "type": "number",
      "required": false,
      "maps_to": "haircare.length_log_seed"
    },
    {
      "id": "q.length_goal",
      "text": "Length goal",
      "type": "single",
      "options": [
        "keep_short",
        "chin",
        "shoulder",
        "long"
      ],
      "required": false,
      "maps_to": "haircare.secondary_branch"
    },
    {
      "id": "q.scalp",
      "text": "Scalp",
      "type": "single",
      "options": [
        "oily",
        "normal",
        "dry"
      ],
      "required": false,
      "maps_to": "haircare.wash_frequency"
    },
    {
      "id": "q.bh_areas",
      "text": "Body-hair areas and method per area",
      "type": "area_method",
      "options": [
        "trim",
        "shave",
        "depilatory",
        "epilate",
        "wax",
        "ipl",
        "leave"
      ],
      "required": false,
      "maps_to": "body-hair.branch"
    },
    {
      "id": "q.skin_tone",
      "text": "Skin tone (for IPL suitability only)",
      "type": "single",
      "options": [
        "fair",
        "light",
        "medium",
        "olive",
        "brown",
        "dark_brown",
        "dark"
      ],
      "required": false,
      "maps_to": "body-hair.ipl_lock"
    },
    {
      "id": "q.fitness_level",
      "text": "Current activity",
      "type": "single",
      "options": [
        "mostly_inactive",
        "some_walking",
        "exercise_1_2_per_week",
        "exercise_3_plus_per_week"
      ],
      "required": false,
      "maps_to": "fitness.start"
    },
    {
      "id": "q.fitness_limits",
      "text": "Limitations",
      "type": "multi",
      "options": [
        "knee",
        "hip",
        "lower_back",
        "shoulder",
        "wrist",
        "none",
        "other_text"
      ],
      "required": false,
      "maps_to": "fitness.exclusions"
    },
    {
      "id": "q.diet",
      "text": "Diet",
      "type": "single",
      "options": [
        "omnivore",
        "pescatarian",
        "vegetarian",
        "vegan"
      ],
      "required": false,
      "maps_to": "meals.filter"
    },
    {
      "id": "q.allergies",
      "text": "Allergies / foods to exclude",
      "type": "text",
      "required": false,
      "maps_to": "meals.exclude"
    },
    {
      "id": "q.eating_disorder",
      "text": "Current or past eating disorder",
      "type": "bool",
      "required": false,
      "maps_to": "nutrition.ed_flag"
    },
    {
      "id": "q.cal_floor",
      "text": "Calorie floor (kcal/day). Required. The app never suggests a value.",
      "type": "number",
      "required": true,
      "maps_to": "nutrition.floor",
      "note": "If ≤ 1200: show 'Intakes at this level need medical supervision (NHS).' and require confirmation."
    },
    {
      "id": "q.cal_target",
      "text": "Starting calorie target (kcal/day)",
      "type": "number",
      "required": true,
      "maps_to": "nutrition.target",
      "note": "Must be ≥ floor."
    },
    {
      "id": "q.style_direction",
      "text": "Style direction",
      "type": "multi",
      "options": [
        "classic_femboy",
        "soft_femboy",
        "twink",
        "androgynous"
      ],
      "required": false,
      "maps_to": "style.branch"
    },
    {
      "id": "q.style_budget",
      "text": "Monthly clothing budget and price per tier (low/mid/high)",
      "type": "budget",
      "required": false,
      "maps_to": "style.next_buy_budget"
    },
    {
      "id": "q.decor_style",
      "text": "Room style",
      "type": "single",
      "options": [
        "soft_pastel",
        "scandi_minimal",
        "cosy_cottage",
        "japandi",
        "undecided"
      ],
      "required": false,
      "maps_to": "decor.branch"
    },
    {
      "id": "q.decor_budget",
      "text": "Monthly decor budget",
      "type": "number",
      "required": false,
      "maps_to": "decor.budget"
    },
    {
      "id": "q.renting",
      "text": "Renting (no painting/drilling)",
      "type": "bool",
      "required": false,
      "maps_to": "decor.renter_mode"
    },
    {
      "id": "q.voice_goal",
      "text": "Voice goal",
      "type": "single",
      "options": [
        "softer",
        "androgynous",
        "feminine",
        "skip"
      ],
      "required": false,
      "maps_to": "voice.enable"
    },
    {
      "id": "q.voice_issues",
      "text": "Current hoarseness, voice pain or diagnosed voice problem",
      "type": "bool",
      "required": false,
      "maps_to": "voice.lock"
    },
    {
      "id": "q.pelvic_symptoms",
      "text": "Current pelvic pain, leaking or urgency",
      "type": "bool",
      "required": false,
      "maps_to": "sexual.pf_lock"
    },
    {
      "id": "q.gear_materials",
      "text": "Gear materials owned",
      "type": "multi",
      "options": [
        "silicone",
        "glass",
        "metal",
        "tpe_jelly",
        "none"
      ],
      "required": false,
      "maps_to": "sexual.gear_items"
    },
    {
      "id": "q.privacy",
      "text": "Hide sexual track on main view by default",
      "type": "bool",
      "required": false,
      "maps_to": "ui.sexual_collapsed"
    }
  ]
}
```

## Answer mapping

```json
{
  "block": "table",
  "id": "questionnaire.mapping",
  "columns": [
    "question",
    "answer",
    "effect"
  ],
  "rows": [
    [
      "q.tracks_on/q.lifestyle_areas",
      "unchecked",
      "programme disabled; its items hidden"
    ],
    [
      "q.time_per_day",
      "N",
      "generator fills tasks by priority (safety > daily base > weekly > optional) until N minutes; overflow moves to tomorrow"
    ],
    [
      "q.skin_type",
      "any",
      "sets skincare branch; picks cleanser/moisturiser items from skincare.branches"
    ],
    [
      "q.skin_type",
      "not_sure",
      "branch=normal for 14 days, then re-ask"
    ],
    [
      "q.skin_concerns",
      "breakouts|texture",
      "level-3 active = skin.retinoid_low (or skin.bha_aha for oily)"
    ],
    [
      "q.skin_concerns",
      "dark_spots",
      "level-3 active = skin.vitc_serum"
    ],
    [
      "q.skin_concerns",
      "redness|dryness",
      "level-3 = skin.l3.barrier only; retinoid hidden"
    ],
    [
      "q.skin_conditions",
      "true",
      "all actives locked; one line: 'See a dermatologist before adding actives.'"
    ],
    [
      "q.hair_type + q.length_goal",
      "any",
      "haircare branch; trim interval from haircare.trim_by_goal; seeds growth ETA"
    ],
    [
      "q.scalp",
      "oily/normal/dry",
      "picks row in haircare.wash_frequency"
    ],
    [
      "q.bh_areas",
      "method per area",
      "body-hair tasks per area with that method's cycle; 'leave' = no tasks"
    ],
    [
      "q.skin_tone",
      "dark_brown|dark",
      "IPL level locked: 'Most at-home IPL devices are not suitable for this skin tone.'"
    ],
    [
      "q.fitness_level",
      "mostly_inactive|some_walking",
      "fitness phase 1, walk starts at 15 min"
    ],
    [
      "q.fitness_level",
      "exercise_3_plus_per_week",
      "offer start at fitness phase 2 (user confirms; logged-day counter starts at that phase's default)"
    ],
    [
      "q.fitness_limits",
      "knee",
      "swap lunges/step-ups -> glute bridge variations; no deep squats"
    ],
    [
      "q.fitness_limits",
      "lower_back",
      "swap bird-dog/forward fold -> dead bug/supine stretches; line: 'Check with a physio if pain persists.'"
    ],
    [
      "q.fitness_limits",
      "shoulder|wrist",
      "remove side plank and band upper-body; use forearm or standing alternatives"
    ],
    [
      "q.diet + q.allergies",
      "any",
      "filters meals.library by diet_tags; excludes meals containing listed foods"
    ],
    [
      "q.eating_disorder",
      "true",
      "target reduction off by default; line: 'Speak to a healthcare professional before using calorie targets (NHS).'"
    ],
    [
      "q.cal_floor",
      "value",
      "binding minimum for every plan, balancer and reduction"
    ],
    [
      "q.style_direction",
      "any",
      "style branch; silhouettes, palettes (suits column), formulas and next-buy rules filtered"
    ],
    [
      "q.decor_style",
      "undecided",
      "decor.l1.choose stays open until picked"
    ],
    [
      "q.renting",
      "true",
      "paint projects hidden; peel-and-stick/strip alternatives shown"
    ],
    [
      "q.voice_goal",
      "skip",
      "voice programme off"
    ],
    [
      "q.voice_issues",
      "true",
      "voice drills locked; line: 'See a doctor (ENT) or speech-language pathologist first.'; hydration task kept"
    ],
    [
      "q.pelvic_symptoms",
      "true",
      "pelvic floor strengthening locked; reverse Kegel and paced sessions (sw.l3.timer) locked; line: 'See a GP or pelvic health physiotherapist first.'"
    ],
    [
      "q.gear_materials",
      "list",
      "adds matching rows of sexualwellness.gear_care to the gear-care task"
    ],
    [
      "all",
      "default",
      "every enabled track starts at phase 1 with 0 logged days unless an offer above is accepted"
    ]
  ]
}
```

## Sources

See the safety rules and sources in meals.md (NHS), skincare.md (AAD), body-hair.md (CDA, device manual), voice.md (NIDCD/ASHA) and sexual-wellness.md (NHS pelvic health).

```json
{
  "block": "sources",
  "sources": []
}
```
