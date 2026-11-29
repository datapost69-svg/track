# Body-hair maintenance

Per-area maintenance on top of body-hair.md. Areas: armpits, chest, stomach, back, arms, legs, pubic. Goals per area: removed, trimmed/light, left alone. Intervals are app defaults unless `interval_basis` names a source; the app never changes them by itself and only offers More often / Less often within `interval_control`. Products use the products/offers schema (URLs are plain data). Content is practical and non-explicit.

```json
{
  "block": "programme",
  "id": "body-hair-maintenance",
  "track": "lifestyle",
  "title": "Body-hair maintenance",
  "areas": [
    "armpits",
    "chest",
    "stomach",
    "back",
    "arms",
    "legs",
    "pubic"
  ],
  "goals": [
    "removed",
    "trimmed_light",
    "left_alone"
  ],
  "methods": {
    "razor": {
      "result": "removed",
      "optional": false
    },
    "trimmer": {
      "result": "trimmed_light",
      "optional": false
    },
    "electric_shaver": {
      "result": "removed",
      "optional": false
    },
    "depilatory_cream": {
      "result": "removed",
      "optional": false
    },
    "waxing": {
      "result": "removed",
      "optional": true
    },
    "epilation": {
      "result": "removed",
      "optional": true
    }
  }
}
```

## Area x method matrix

```json
{
  "block": "table",
  "id": "bodyhair.matrix",
  "rows": [
    {
      "area": "armpits",
      "method": "razor",
      "default_interval_days": 3,
      "interval_control": {
        "min": 2,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS: avoid shaving every day if possible (ingrown hairs).",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "armpits",
      "method": "trimmer",
      "default_interval_days": 10,
      "interval_control": {
        "min": 3,
        "max": 60,
        "step": 1
      },
      "interval_basis": "App default.",
      "src": [],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "armpits",
      "method": "electric_shaver",
      "default_interval_days": 3,
      "interval_control": {
        "min": 1,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS suggests an electric razor instead of wet shaving if ingrown hairs are a problem.",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "armpits",
      "method": "depilatory_cream",
      "default_interval_days": 5,
      "interval_control": {
        "min": 3,
        "max": 30,
        "step": 1
      },
      "interval_basis": "Minimum 3 days: Veet label 'Always leave 72 hours between hair removal sessions'. Default within label's 'up to 7 days of smoothness'.",
      "src": [
        "S5",
        "S6"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "armpits",
      "method": "waxing",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "21 days: regrowth after 2–3 weeks (DermNet, Canadian Dermatology Association). Min/max are app defaults.",
      "src": [
        "S3",
        "S4"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "armpits",
      "method": "epilation",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "App default, set equal to waxing because both remove hair from the root (DermNet classes waxing as epilation).",
      "src": [
        "S3"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "chest",
      "method": "razor",
      "default_interval_days": 4,
      "interval_control": {
        "min": 2,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS: avoid shaving every day if possible (ingrown hairs).",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "chest",
      "method": "trimmer",
      "default_interval_days": 10,
      "interval_control": {
        "min": 3,
        "max": 60,
        "step": 1
      },
      "interval_basis": "App default.",
      "src": [],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "chest",
      "method": "electric_shaver",
      "default_interval_days": 4,
      "interval_control": {
        "min": 1,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS suggests an electric razor instead of wet shaving if ingrown hairs are a problem.",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "chest",
      "method": "depilatory_cream",
      "default_interval_days": 6,
      "interval_control": {
        "min": 3,
        "max": 30,
        "step": 1
      },
      "interval_basis": "Minimum 3 days: Veet label 'Always leave 72 hours between hair removal sessions'. Default within label's 'up to 7 days of smoothness'.",
      "src": [
        "S5",
        "S6"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": [
        "Avoid nipples (label)."
      ]
    },
    {
      "area": "chest",
      "method": "waxing",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "21 days: regrowth after 2–3 weeks (DermNet, Canadian Dermatology Association). Min/max are app defaults.",
      "src": [
        "S3",
        "S4"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "chest",
      "method": "epilation",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "App default, set equal to waxing because both remove hair from the root (DermNet classes waxing as epilation).",
      "src": [
        "S3"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "stomach",
      "method": "razor",
      "default_interval_days": 4,
      "interval_control": {
        "min": 2,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS: avoid shaving every day if possible (ingrown hairs).",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "stomach",
      "method": "trimmer",
      "default_interval_days": 10,
      "interval_control": {
        "min": 3,
        "max": 60,
        "step": 1
      },
      "interval_basis": "App default.",
      "src": [],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "stomach",
      "method": "electric_shaver",
      "default_interval_days": 4,
      "interval_control": {
        "min": 1,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS suggests an electric razor instead of wet shaving if ingrown hairs are a problem.",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "stomach",
      "method": "depilatory_cream",
      "default_interval_days": 6,
      "interval_control": {
        "min": 3,
        "max": 30,
        "step": 1
      },
      "interval_basis": "Minimum 3 days: Veet label 'Always leave 72 hours between hair removal sessions'. Default within label's 'up to 7 days of smoothness'.",
      "src": [
        "S5",
        "S6"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "stomach",
      "method": "waxing",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "21 days: regrowth after 2–3 weeks (DermNet, Canadian Dermatology Association). Min/max are app defaults.",
      "src": [
        "S3",
        "S4"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "stomach",
      "method": "epilation",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "App default, set equal to waxing because both remove hair from the root (DermNet classes waxing as epilation).",
      "src": [
        "S3"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "back",
      "method": "razor",
      "default_interval_days": 7,
      "interval_control": {
        "min": 2,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS: avoid shaving every day if possible (ingrown hairs).",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": true,
      "notes": [
        "Hard to reach alone: use a long-handled back shaver/applicator or ask someone (app note)."
      ]
    },
    {
      "area": "back",
      "method": "trimmer",
      "default_interval_days": 14,
      "interval_control": {
        "min": 3,
        "max": 60,
        "step": 1
      },
      "interval_basis": "App default.",
      "src": [],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": [
        "Some body groomers list the back as an intended area (Philips BG3017 page); reach may still need help."
      ]
    },
    {
      "area": "back",
      "method": "electric_shaver",
      "default_interval_days": 7,
      "interval_control": {
        "min": 1,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS suggests an electric razor instead of wet shaving if ingrown hairs are a problem.",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": [
        "Some body groomers list the back as an intended area (Philips BG3017 page); reach may still need help."
      ]
    },
    {
      "area": "back",
      "method": "depilatory_cream",
      "default_interval_days": 7,
      "interval_control": {
        "min": 3,
        "max": 30,
        "step": 1
      },
      "interval_basis": "Minimum 3 days: Veet label 'Always leave 72 hours between hair removal sessions'. Default within label's 'up to 7 days of smoothness'.",
      "src": [
        "S5",
        "S6"
      ],
      "suitable": true,
      "needs_help_or_tool": true,
      "notes": [
        "Hard to reach alone: use a long-handled back shaver/applicator or ask someone (app note)."
      ]
    },
    {
      "area": "back",
      "method": "waxing",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "21 days: regrowth after 2–3 weeks (DermNet, Canadian Dermatology Association). Min/max are app defaults.",
      "src": [
        "S3",
        "S4"
      ],
      "suitable": true,
      "needs_help_or_tool": true,
      "notes": [
        "Hard to reach alone: use a long-handled back shaver/applicator or ask someone (app note)."
      ]
    },
    {
      "area": "back",
      "method": "epilation",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "App default, set equal to waxing because both remove hair from the root (DermNet classes waxing as epilation).",
      "src": [
        "S3"
      ],
      "suitable": true,
      "needs_help_or_tool": true,
      "notes": [
        "Hard to reach alone: use a long-handled back shaver/applicator or ask someone (app note)."
      ]
    },
    {
      "area": "arms",
      "method": "razor",
      "default_interval_days": 5,
      "interval_control": {
        "min": 2,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS: avoid shaving every day if possible (ingrown hairs).",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "arms",
      "method": "trimmer",
      "default_interval_days": 14,
      "interval_control": {
        "min": 3,
        "max": 60,
        "step": 1
      },
      "interval_basis": "App default.",
      "src": [],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "arms",
      "method": "electric_shaver",
      "default_interval_days": 5,
      "interval_control": {
        "min": 1,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS suggests an electric razor instead of wet shaving if ingrown hairs are a problem.",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "arms",
      "method": "depilatory_cream",
      "default_interval_days": 6,
      "interval_control": {
        "min": 3,
        "max": 30,
        "step": 1
      },
      "interval_basis": "Minimum 3 days: Veet label 'Always leave 72 hours between hair removal sessions'. Default within label's 'up to 7 days of smoothness'.",
      "src": [
        "S5",
        "S6"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "arms",
      "method": "waxing",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "21 days: regrowth after 2–3 weeks (DermNet, Canadian Dermatology Association). Min/max are app defaults.",
      "src": [
        "S3",
        "S4"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "arms",
      "method": "epilation",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "App default, set equal to waxing because both remove hair from the root (DermNet classes waxing as epilation).",
      "src": [
        "S3"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "legs",
      "method": "razor",
      "default_interval_days": 4,
      "interval_control": {
        "min": 2,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS: avoid shaving every day if possible (ingrown hairs).",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "legs",
      "method": "trimmer",
      "default_interval_days": 14,
      "interval_control": {
        "min": 3,
        "max": 60,
        "step": 1
      },
      "interval_basis": "App default.",
      "src": [],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "legs",
      "method": "electric_shaver",
      "default_interval_days": 4,
      "interval_control": {
        "min": 1,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS suggests an electric razor instead of wet shaving if ingrown hairs are a problem.",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "legs",
      "method": "depilatory_cream",
      "default_interval_days": 6,
      "interval_control": {
        "min": 3,
        "max": 30,
        "step": 1
      },
      "interval_basis": "Minimum 3 days: Veet label 'Always leave 72 hours between hair removal sessions'. Default within label's 'up to 7 days of smoothness'.",
      "src": [
        "S5",
        "S6"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "legs",
      "method": "waxing",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "21 days: regrowth after 2–3 weeks (DermNet, Canadian Dermatology Association). Min/max are app defaults.",
      "src": [
        "S3",
        "S4"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "legs",
      "method": "epilation",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "App default, set equal to waxing because both remove hair from the root (DermNet classes waxing as epilation).",
      "src": [
        "S3"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "pubic",
      "method": "razor",
      "default_interval_days": 4,
      "interval_control": {
        "min": 2,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS: avoid shaving every day if possible (ingrown hairs).",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": [
        "Trim long hair first; go slowly on folds; skin is easily irritated (app note)."
      ]
    },
    {
      "area": "pubic",
      "method": "trimmer",
      "default_interval_days": 10,
      "interval_control": {
        "min": 3,
        "max": 60,
        "step": 1
      },
      "interval_basis": "App default.",
      "src": [],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "pubic",
      "method": "electric_shaver",
      "default_interval_days": 4,
      "interval_control": {
        "min": 1,
        "max": 30,
        "step": 1
      },
      "interval_basis": "App default. NHS suggests an electric razor instead of wet shaving if ingrown hairs are a problem.",
      "src": [
        "S1"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": []
    },
    {
      "area": "pubic",
      "method": "depilatory_cream",
      "default_interval_days": 6,
      "interval_control": {
        "min": 3,
        "max": 30,
        "step": 1
      },
      "interval_basis": "Minimum 3 days: Veet label 'Always leave 72 hours between hair removal sessions'. Default within label's 'up to 7 days of smoothness'.",
      "src": [
        "S5",
        "S6"
      ],
      "suitable": "bikini_line_only",
      "needs_help_or_tool": false,
      "notes": [
        "Veet label: suitable for bikini line; NOT for genitals, around the anus or nipples."
      ]
    },
    {
      "area": "pubic",
      "method": "waxing",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "21 days: regrowth after 2–3 weeks (DermNet, Canadian Dermatology Association). Min/max are app defaults.",
      "src": [
        "S3",
        "S4"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": [
        "Most sensitive area; many people use a salon for waxing here (app note)."
      ]
    },
    {
      "area": "pubic",
      "method": "epilation",
      "default_interval_days": 21,
      "interval_control": {
        "min": 14,
        "max": 60,
        "step": 7
      },
      "interval_basis": "App default, set equal to waxing because both remove hair from the root (DermNet classes waxing as epilation).",
      "src": [
        "S3"
      ],
      "suitable": true,
      "needs_help_or_tool": false,
      "notes": [
        "Most sensitive area; many people use a salon for waxing here (app note)."
      ]
    }
  ]
}
```

## Methods

```json
{
  "block": "table",
  "id": "bodyhair.methods",
  "rows": [
    {
      "id": "razor",
      "title": "Razor (wet shave)",
      "tasks": [
        "bh.l1.shave",
        "bh.l1.blade_log",
        "bh.l1.aftercare"
      ],
      "prep": [
        "Trim hair longer than a few mm first.",
        "Wet skin with warm water, or shave at the end of a shower.",
        "Apply shaving gel or cream (sensitive-skin label if needed)."
      ],
      "steps": [
        "Shave in the direction the hair grows.",
        "Use as few strokes as possible; light pressure.",
        "Rinse the blade after every stroke.",
        "Stretch skin gently on curves."
      ],
      "aftercare": [
        "Hold a cool, wet cloth on the skin.",
        "Fragrance-free moisturiser.",
        "Let the razor dry fully; store dry."
      ],
      "prevent": [
        "Sharp blade: replace disposables/cartridges after 5–7 shaves (AAD).",
        "Do not shave too close; leaving about 1 mm stubble helps (NHS).",
        "Avoid shaving every day if possible (NHS).",
        "Exfoliate between sessions, not right after shaving (app note).",
        "Do not pick or squeeze ingrown hairs (NHS)."
      ],
      "src": [
        "S1",
        "S2",
        "S7"
      ]
    },
    {
      "id": "trimmer",
      "title": "Trimmer / body groomer",
      "tasks": [
        "bh.l1.trim"
      ],
      "prep": [
        "Dry hair (Philips: best results on dry hair).",
        "Choose guard length; start longer."
      ],
      "steps": [
        "Move against the direction of growth with a guard for an even length (app note).",
        "Hold skin taut on curves; small passes.",
        "Pubic area: use a groomer with a skin guard; go slowly."
      ],
      "aftercare": [
        "Rinse or brush the head clean.",
        "Moisturise if skin feels dry."
      ],
      "prevent": [
        "Trimming leaves length, so ingrown hairs and razor bumps are less likely than with close shaving (NHS: leave stubble)."
      ],
      "src": [
        "S1",
        "S8"
      ]
    },
    {
      "id": "electric_shaver",
      "title": "Electric shaver / foil body shaver",
      "tasks": [
        "bh.l1.shave",
        "bh.l1.aftercare"
      ],
      "prep": [
        "Pre-trim thick or long hair (Philips page).",
        "Dry skin unless the shaver is wet/dry."
      ],
      "steps": [
        "Slow passes; let the foil follow contours.",
        "Do not press hard."
      ],
      "aftercare": [
        "Clean the foil after each use.",
        "Moisturiser."
      ],
      "prevent": [
        "NHS lists an electric razor as an alternative to wet shaving when ingrown hairs are a problem."
      ],
      "src": [
        "S1",
        "S8"
      ]
    },
    {
      "id": "depilatory_cream",
      "title": "Depilatory (hair removal) cream",
      "tasks": [
        "bh.l3.patch",
        "bh.l3.depilatory",
        "bh.l1.aftercare"
      ],
      "prep": [
        "Patch test before every use: apply and remove on a small part of the area, wait 24 hours (Veet label).",
        "Skin must be unbroken, not irritated or sunburnt.",
        "Check the label's body areas."
      ],
      "steps": [
        "Spread evenly to fully coat the hair.",
        "Test a small patch after the label's minimum time (Veet: 5 minutes).",
        "Never exceed the label's maximum time (Veet: 10 minutes total).",
        "Remove with the spatula, rinse thoroughly, pat dry."
      ],
      "aftercare": [
        "Wait 24 hours before antiperspirant, perfumed products, swimming, sunbathing or tanning (Veet label).",
        "Do not scratch."
      ],
      "prevent": [
        "Stop and rinse with cold water if it stings or burns during use (label).",
        "Keep at least 72 hours between sessions (label)."
      ],
      "src": [
        "S5",
        "S6",
        "S4"
      ]
    },
    {
      "id": "waxing",
      "title": "Waxing (optional)",
      "tasks": [
        "bh.l3.patch",
        "bh.l3.wax",
        "bh.l1.aftercare"
      ],
      "prep": [
        "Hair long enough for the wax to grip (check kit instructions).",
        "Not on irritated, sunburnt or broken skin (DermNet).",
        "Stop topical retinoids 3–4 weeks before waxing (DermNet)."
      ],
      "steps": [
        "Follow kit instructions; test temperature on a small area for warm wax.",
        "Apply in the direction of growth, remove quickly against it."
      ],
      "aftercare": [
        "Redness and sensitivity can last hours (Canadian Dermatology Association).",
        "Cool compress; fragrance-free moisturiser."
      ],
      "prevent": [
        "Wax not too hot (burn risk).",
        "Exfoliate gently between sessions (app note)."
      ],
      "src": [
        "S3",
        "S4"
      ]
    },
    {
      "id": "epilation",
      "title": "Epilator (optional)",
      "tasks": [
        "bh.l3.epilate",
        "bh.l1.aftercare"
      ],
      "prep": [
        "Exfoliate the day before (app note).",
        "Follow device instructions for wet/dry use."
      ],
      "steps": [
        "Hold the epilator at the angle the manual gives; move slowly against the growth.",
        "Hold skin taut."
      ],
      "aftercare": [
        "Cool compress; fragrance-free moisturiser."
      ],
      "prevent": [
        "Exfoliate between sessions to help release trapped hairs (NHS: exfoliating scrub)."
      ],
      "src": [
        "S1"
      ]
    }
  ]
}
```

## Presets

```json
{
  "block": "presets",
  "kind": "body_hair",
  "presets": [
    {
      "id": "bhm.smooth_all_over",
      "title": "Smooth all over",
      "areas": {
        "armpits": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 3
        },
        "chest": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        },
        "stomach": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        },
        "back": {
          "goal": "removed",
          "method": "electric_shaver",
          "interval_days": 7
        },
        "arms": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 5
        },
        "legs": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        },
        "pubic": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        }
      },
      "user_editable": true,
      "suggested_for_body_presets": [
        "body.slim_twink",
        "body.classic_femboy"
      ]
    },
    {
      "id": "bhm.light_hair",
      "title": "Light hair",
      "areas": {
        "armpits": {
          "goal": "trimmed_light",
          "method": "trimmer",
          "interval_days": 10
        },
        "chest": {
          "goal": "trimmed_light",
          "method": "trimmer",
          "interval_days": 10
        },
        "stomach": {
          "goal": "trimmed_light",
          "method": "trimmer",
          "interval_days": 10
        },
        "back": {
          "goal": "trimmed_light",
          "method": "trimmer",
          "interval_days": 14
        },
        "arms": {
          "goal": "trimmed_light",
          "method": "trimmer",
          "interval_days": 14
        },
        "legs": {
          "goal": "trimmed_light",
          "method": "trimmer",
          "interval_days": 14
        },
        "pubic": {
          "goal": "trimmed_light",
          "method": "trimmer",
          "interval_days": 10
        }
      },
      "user_editable": true,
      "suggested_for_body_presets": [
        "body.lean_androgynous"
      ]
    },
    {
      "id": "bhm.pubic_only",
      "title": "Pubic only",
      "areas": {
        "armpits": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "chest": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "stomach": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "back": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "arms": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "legs": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "pubic": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        }
      },
      "user_editable": true
    },
    {
      "id": "bhm.except_pubic",
      "title": "Everything except pubic",
      "areas": {
        "armpits": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 3
        },
        "chest": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        },
        "stomach": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        },
        "back": {
          "goal": "removed",
          "method": "electric_shaver",
          "interval_days": 7
        },
        "arms": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 5
        },
        "legs": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        },
        "pubic": {
          "goal": "trimmed_light",
          "method": "trimmer",
          "interval_days": 10
        }
      },
      "user_editable": true,
      "suggested_for_body_presets": [
        "body.soft_femboy"
      ]
    },
    {
      "id": "bhm.armpits_only",
      "title": "Armpits only",
      "areas": {
        "armpits": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 3
        },
        "chest": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "stomach": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "back": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "arms": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "legs": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "pubic": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        }
      },
      "user_editable": true
    },
    {
      "id": "bhm.except_armpits",
      "title": "Everything except armpits",
      "areas": {
        "armpits": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "chest": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        },
        "stomach": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        },
        "back": {
          "goal": "removed",
          "method": "electric_shaver",
          "interval_days": 7
        },
        "arms": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 5
        },
        "legs": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        },
        "pubic": {
          "goal": "removed",
          "method": "razor",
          "interval_days": 4
        }
      },
      "user_editable": true
    },
    {
      "id": "bhm.custom",
      "title": "Custom",
      "areas": {
        "armpits": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "chest": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "stomach": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "back": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "arms": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "legs": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        },
        "pubic": {
          "goal": "left_alone",
          "method": null,
          "interval_days": null
        }
      },
      "user_editable": true,
      "note": "All areas start as left_alone; the user picks goal and method per area."
    }
  ]
}
```

## Config schema

```json
{
  "block": "config_schema",
  "id": "bodyhair.config",
  "views": {
    "simple": "Shows only the preset picker (presets block); per-area values come from the preset.",
    "advanced": "Shows one row per area with goal, method, interval and last done (the per_area fields), starting from the chosen preset.",
    "default_view": "simple",
    "setting": "view: simple|advanced, per user, switchable any time; switching never changes values"
  },
  "per_area": {
    "goal": "removed|trimmed_light|left_alone",
    "method": "razor|trimmer|electric_shaver|depilatory_cream|waxing|epilation|null",
    "interval_days": "int, starts at matrix default_interval_days",
    "last_done": "ISO date|null"
  },
  "example": {
    "preset": "bhm.except_pubic",
    "areas": {
      "legs": {
        "goal": "removed",
        "method": "razor",
        "interval_days": 4,
        "last_done": "2026-11-18"
      },
      "pubic": {
        "goal": "trimmed_light",
        "method": "trimmer",
        "interval_days": 10,
        "last_done": null
      }
    }
  },
  "rules": [
    "Due date = last_done + interval_days; the scheduler shows a task on or after it.",
    "The app never changes interval_days by itself; it only shows More often / Less often buttons that move interval_days by the matrix step, clamped to min/max.",
    "Changing goal to left_alone removes the area's tasks; method null = no task.",
    "Depilatory cream on pubic is limited to bikini line (suitability flag); the app warns, never auto-selects it.",
    "Patch-test task bh.l3.patch gates depilatory and wax tasks per the label (24 h before every use for Veet).",
    "Areas due on the same day are grouped into one task."
  ]
}
```

## Task reuse

```json
{
  "block": "table",
  "id": "bodyhair.task_reuse",
  "rows": [
    {
      "task": "bh.l1.trim",
      "used_for": "trimmer sessions"
    },
    {
      "task": "bh.l1.shave",
      "used_for": "razor and electric shaver sessions"
    },
    {
      "task": "bh.l1.blade_log",
      "used_for": "razor blade count"
    },
    {
      "task": "bh.l1.aftercare",
      "used_for": "after every method"
    },
    {
      "task": "bh.l2.exfoliate",
      "used_for": "between sessions"
    },
    {
      "task": "bh.l2.ingrown_check",
      "used_for": "weekly bump check"
    },
    {
      "task": "bh.l2.direction_map",
      "used_for": "before first razor use per area"
    },
    {
      "task": "bh.l3.patch",
      "used_for": "depilatory/wax patch test"
    },
    {
      "task": "bh.l3.depilatory",
      "used_for": "cream sessions"
    },
    {
      "task": "bh.l3.wax",
      "used_for": "wax sessions"
    },
    {
      "task": "bh.l3.epilate",
      "used_for": "epilator sessions"
    }
  ],
  "note": "Existing body-hair.md tasks; the scheduler instantiates them per area from the config."
}
```

## Products (UK)

```json
{
  "block": "products",
  "products": [
    {
      "id": "bhp.razor.mach3",
      "name": "Gillette Mach3 Razor, 1 Handle + 12 Blades",
      "brand": "Gillette",
      "category": "razor",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "3 blades",
        "lubricating strip"
      ],
      "why": "Cartridge razor with a large blade supply.",
      "texture": "n/a",
      "cautions": "Replace cartridge after 5–7 shaves (AAD) even though the pack claims 15.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 28.52,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "Amazon UK",
          "url": "https://www.amazon.co.uk/dp/B0BLVPLN8N",
          "price_gbp": 28.52,
          "size": "handle + 12 blades",
          "availability": "in stock; sold by third-party seller (Magicbook)",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "price_per_ml": null,
          "last_checked": "2026-11-20"
        }
      ],
      "actives": [],
      "fragrance_free": "n/a",
      "fragrance_free_basis": "not applicable/not stated",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l1.shave"
      ],
      "category_group": "body_hair"
    },
    {
      "id": "bhp.razor.intuition",
      "name": "Wilkinson Sword Intuition 2in1 Soap & Shave Sensitive Razor (handle + 1 blade)",
      "brand": "Wilkinson Sword",
      "category": "razor",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "4 blades",
        "built-in soap with aloe"
      ],
      "why": "Razor with built-in soap; no separate gel needed.",
      "texture": "n/a",
      "cautions": "Soap contains fragrance (Parfum, per page).",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 4.74,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "Amazon UK",
          "url": "https://www.amazon.co.uk/dp/B0GL2NWDKM",
          "price_gbp": 4.74,
          "size": "handle + 1 blade",
          "availability": "in stock",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "price_per_ml": null,
          "last_checked": "2026-11-20"
        }
      ],
      "actives": [],
      "fragrance_free": "n/a",
      "fragrance_free_basis": "not applicable/not stated",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l1.shave"
      ],
      "category_group": "body_hair"
    },
    {
      "id": "bhp.gel.gillette_sensitive",
      "name": "Gillette Series Sensitive Shaving Gel 200ml",
      "brand": "Gillette",
      "category": "shaving_gel",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "aloe"
      ],
      "why": "Low-cost sensitive shave gel.",
      "texture": "gel",
      "cautions": "Lightly fragranced and contains menthol (INCI); aerosol.",
      "size_ml_or_g": 200,
      "size_unit": "ml",
      "price_gbp_from": 2.85,
      "price_per_ml_from": 0.014,
      "offers": [
        {
          "retailer": "Amazon UK",
          "url": "https://www.amazon.co.uk/dp/B014DGAIYE",
          "price_gbp": 2.85,
          "size": "200ml",
          "availability": "in stock; sold by Morrisons",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "price_per_ml": 0.014,
          "last_checked": "2026-11-20"
        }
      ],
      "actives": [],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l1.shave"
      ],
      "category_group": "body_hair"
    },
    {
      "id": "bhp.gel.fur_shave",
      "name": "Fur Shave Cream 5 fl. oz",
      "brand": "Fur",
      "category": "shaving_gel",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Body shave cream.",
      "texture": "cream",
      "cautions": "Patch test.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 36.0,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/fur-shave-cream-5-fl.-oz/12878249/",
          "price_gbp": 36.0,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l1.shave"
      ],
      "category_group": "body_hair"
    },
    {
      "id": "bhp.trimmer.wahl_face_body",
      "name": "Wahl Trimmer Kit Face and Body Hair",
      "brand": "Wahl",
      "category": "trimmer",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "guards"
      ],
      "why": "Face-and-body trimmer kit.",
      "texture": "n/a",
      "cautions": "Use guards on sensitive areas.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 29.99,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/wahl-trimmer-kit-face-and-body-hair/12671927/",
          "price_gbp": 29.99,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": "unknown",
      "fragrance_free_basis": "not stated",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l1.trim"
      ],
      "category_group": "body_hair"
    },
    {
      "id": "bhp.groomer.philips_bg3017",
      "name": "Philips Bodygroom Series 3000 BG3017/01",
      "brand": "Philips",
      "category": "body_groomer",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "3 mm comb",
        "2D foil shaver"
      ],
      "why": "Showerproof body/groin groomer with foil shaver and 3 mm comb.",
      "texture": "n/a",
      "cautions": "Out of stock on Philips UK when checked.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 44.99,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "Philips UK",
          "url": "https://www.philips.co.uk/shop/UK_Garment_Care_Essentials/personal-care/body-groomers/bodygroom-series-3000-showerproof-groin-and-body-trimmer/p/BG3017_01",
          "price_gbp": 44.99,
          "size": "1 unit",
          "availability": "page says out of stock",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "price_per_ml": null,
          "last_checked": "2026-11-20"
        }
      ],
      "actives": [],
      "fragrance_free": "n/a",
      "fragrance_free_basis": "not applicable/not stated",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l1.trim",
        "bh.l1.shave"
      ],
      "category_group": "body_hair"
    },
    {
      "id": "bhp.groomer.wahl_aqua",
      "name": "Wahl Trimmer Kit Aqua Blade Multigroomer",
      "brand": "Wahl",
      "category": "body_groomer",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "wet/dry multigroomer"
      ],
      "why": "Wet/dry multigroomer kit.",
      "texture": "n/a",
      "cautions": "Check attachments for body vs face use.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 104.99,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/wahl-trimmer-kit-aqua-blade-multigroomer/12671932/",
          "price_gbp": 104.99,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/",
          "price_gbp": null,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": false,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": "unknown",
      "fragrance_free_basis": "not stated",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l1.trim"
      ],
      "category_group": "body_hair"
    },
    {
      "id": "bhp.shaver.magnitone",
      "name": "MAGNITONE London Go Bare! Rechargeable Mini Lady Shaver - Pink",
      "brand": "MAGNITONE London",
      "category": "electric_shaver",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "mini foil shaver"
      ],
      "why": "Small rechargeable shaver for armpits and small areas.",
      "texture": "n/a",
      "cautions": "Small head: slow on large areas.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 21.0,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/magnitone-london-go-bare-rechargeable-mini-lady-shaver-pink/11492201/",
          "price_gbp": 21.0,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": "unknown",
      "fragrance_free_basis": "not stated",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l1.shave"
      ],
      "category_group": "body_hair"
    },
    {
      "id": "bhp.cream.veet_pure_sensitive",
      "name": "Veet Pure Hair Removal Cream Legs & Body Sensitive 200ml",
      "brand": "Veet",
      "category": "depilatory_cream",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "potassium thioglycolate",
        "calcium hydroxide",
        "aloe"
      ],
      "why": "Depilatory cream for legs, arms, underarms, bikini line.",
      "texture": "cream",
      "cautions": "Label: patch test 24 h before every use; max 10 min; 72 h between sessions; not for genitals, around the anus or nipples; contains fragrance.",
      "size_ml_or_g": 200,
      "size_unit": "ml",
      "price_gbp_from": 8.6,
      "price_per_ml_from": 0.043,
      "offers": [
        {
          "retailer": "Amazon UK",
          "url": "https://www.amazon.co.uk/dp/B001DUUPQ0",
          "price_gbp": 9.0,
          "size": "200ml",
          "availability": "in stock; sold by Morrisons",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "price_per_ml": 0.045,
          "last_checked": "2026-11-20"
        },
        {
          "retailer": "Tesco",
          "url": "https://www.tesco.com/shop/en-GB/products/253507478",
          "price_gbp": 8.6,
          "size": "200ml",
          "availability": "£6.90 with Clubcard (page)",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "price_per_ml": 0.043,
          "last_checked": "2026-11-20"
        }
      ],
      "actives": [],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l3.depilatory",
        "bh.l3.patch"
      ],
      "category_group": "body_hair"
    },
    {
      "id": "bhp.after.espa_postshave",
      "name": "ESPA Post Shave Rescue 50ml",
      "brand": "ESPA",
      "category": "aftercare",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Post-shave soothing balm.",
      "texture": "balm",
      "cautions": "Patch test.",
      "size_ml_or_g": 50.0,
      "size_unit": "ml",
      "price_gbp_from": 21.0,
      "price_per_ml_from": 0.42,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/espa-post-shave-rescue-50ml/13106647/",
          "price_gbp": 21.0,
          "size": "50ml",
          "price_per_ml": 0.42,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/espa-post-shave-rescue-50ml/13106647/",
          "price_gbp": 28.0,
          "size": "50ml",
          "price_per_ml": 0.56,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l1.aftercare"
      ],
      "category_group": "body_hair"
    },
    {
      "id": "bhp.ingrown.fur_concentrate",
      "name": "Fur Ingrown Concentrate 0.5 fl. oz",
      "brand": "Fur",
      "category": "ingrown_treatment",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Targeted ingrown-hair concentrate.",
      "texture": "oil/serum",
      "cautions": "Patch test; not on broken skin.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 32.0,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/fur-ingrown-concentrate-0.5-fl.-oz/12878246/",
          "price_gbp": 32.0,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l2.ingrown_check"
      ],
      "category_group": "body_hair"
    },
    {
      "id": "bhp.exf.ameliorate_exfoliant",
      "name": "AMELIORATE Transforming Body Exfoliant 100ml",
      "brand": "AMELIORATE",
      "category": "exfoliant",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Body exfoliant for between sessions.",
      "texture": "scrub",
      "cautions": "Not right after shaving or waxing (app note).",
      "size_ml_or_g": 100.0,
      "size_unit": "ml",
      "price_gbp_from": 7.5,
      "price_per_ml_from": 0.075,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/ameliorate-transforming-body-exfoliant-100ml/15232437/",
          "price_gbp": 7.5,
          "size": "100ml",
          "price_per_ml": 0.075,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/ameliorate-transforming-body-exfoliant-100ml/15232437/",
          "price_gbp": 10.0,
          "size": "100ml",
          "price_per_ml": 0.1,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "links_tasks": [
        "bh.l2.exfoliate"
      ],
      "category_group": "body_hair"
    }
  ],
  "also_see": [
    "sp.bh.fab_pads",
    "sp.bh.ameliorate_ff",
    "sp.bh.cerave_sa",
    "sp.bh.inkey_bodystick"
  ],
  "note": "also_see = aftercare/ingrown picks already in skincare-products.md"
}
```

## Sources

- [S1] NHS: Ingrown hairs: https://www.nhs.uk/conditions/ingrown-hairs/
- [S2] AAD: How to shave: https://www.aad.org/public/everyday-care/skin-care-basics/hair/how-to-shave
- [S3] DermNet: Waxing: https://dermnetnz.org/topics/waxing
- [S4] Canadian Dermatology Association: Hair removal: https://dermatology.ca/public-patients/diseases-conditions/hair-conditions/hair-removal/
- [S5] Veet Pure Sensitive label text (Tesco product page): https://www.tesco.com/shop/en-GB/products/253507478
- [S6] Veet Pure Sensitive (Amazon UK product page): https://www.amazon.co.uk/dp/B001DUUPQ0
- [S7] AAD: Razor bump prevention: https://www.aad.org/public/everyday-care/skin-care-basics/hair/razor-bump-prevention
- [S8] Philips UK: Bodygroom Series 3000 BG3017/01: https://www.philips.co.uk/shop/UK_Garment_Care_Essentials/personal-care/body-groomers/bodygroom-series-3000-showerproof-groin-and-body-trimmer/p/BG3017_01

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "NHS: Ingrown hairs",
      "url": "https://www.nhs.uk/conditions/ingrown-hairs/"
    },
    {
      "id": "S2",
      "title": "AAD: How to shave",
      "url": "https://www.aad.org/public/everyday-care/skin-care-basics/hair/how-to-shave"
    },
    {
      "id": "S3",
      "title": "DermNet: Waxing",
      "url": "https://dermnetnz.org/topics/waxing"
    },
    {
      "id": "S4",
      "title": "Canadian Dermatology Association: Hair removal",
      "url": "https://dermatology.ca/public-patients/diseases-conditions/hair-conditions/hair-removal/"
    },
    {
      "id": "S5",
      "title": "Veet Pure Sensitive label text (Tesco product page)",
      "url": "https://www.tesco.com/shop/en-GB/products/253507478"
    },
    {
      "id": "S6",
      "title": "Veet Pure Sensitive (Amazon UK product page)",
      "url": "https://www.amazon.co.uk/dp/B001DUUPQ0"
    },
    {
      "id": "S7",
      "title": "AAD: Razor bump prevention",
      "url": "https://www.aad.org/public/everyday-care/skin-care-basics/hair/razor-bump-prevention"
    },
    {
      "id": "S8",
      "title": "Philips UK: Bodygroom Series 3000 BG3017/01",
      "url": "https://www.philips.co.uk/shop/UK_Garment_Care_Essentials/personal-care/body-groomers/bodygroom-series-3000-showerproof-groin-and-body-trimmer/p/BG3017_01"
    }
  ]
}
```
