# Body-hair maintenance

Lifestyle track. Branch key `bh_method` (one or more per body area; questionnaire `q.bh_areas`). Methods are scheduled by regrowth cycle (`per_cycle` reads `bodyhair.methods`). Permanent options (laser, electrolysis) are clinic procedures and out of scope; electrolysis is the only method described as permanent by the CDA.

```json
{
  "block": "programme",
  "id": "body-hair",
  "track": "lifestyle",
  "title": "Body-hair maintenance",
  "branch_key": "bh_method",
  "branches": [
    "trim",
    "shave",
    "depilatory",
    "epilate",
    "wax",
    "ipl"
  ],
  "per_area": true
}
```

## Items

```json
{
  "block": "items",
  "items": [
    {
      "id": "bh.trimmer",
      "name": "Electric body trimmer with guards",
      "category": "body-hair",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "bh.razor",
      "name": "Razor (single or twin blade if prone to bumps) + spare blades",
      "category": "body-hair",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "bh.shave_gel",
      "name": "Moisturising shaving cream or gel (fragrance-free if sensitive)",
      "category": "body-hair",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "bh.moisturiser",
      "name": "Fragrance-free body moisturiser",
      "category": "body-hair",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "bh.exfoliant",
      "name": "Gentle exfoliant (scrub or salicylic acid)",
      "category": "body-hair",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": false
    },
    {
      "id": "bh.depilatory",
      "name": "Depilatory cream for the body area",
      "category": "body-hair",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true
    },
    {
      "id": "bh.epilator",
      "name": "Epilator",
      "category": "body-hair",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true
    },
    {
      "id": "bh.wax_kit",
      "name": "Home wax or sugaring kit",
      "category": "body-hair",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true
    },
    {
      "id": "bh.ipl",
      "name": "At-home IPL device",
      "category": "body-hair",
      "track": "lifestyle",
      "min_phase": 4,
      "optional": true,
      "notes": "Check the device's own skin-tone and hair-colour chart before buying."
    },
    {
      "id": "bh.cool_compress",
      "name": "Clean cloth for cool compress",
      "category": "body-hair",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    }
  ]
}
```

## Levels and tasks

```json
{
  "block": "levels",
  "programme": "body-hair",
  "levels": [
    {
      "level": 1,
      "name": "Trim and shave basics",
      "entry": {
        "track": "lifestyle",
        "phase": 1,
        "default_logged_days": 0
      },
      "tasks": [
        {
          "id": "bh.l1.trim",
          "title": "Trim",
          "frequency": {
            "type": "per_cycle",
            "table": "bodyhair.methods:trim"
          },
          "minutes": 10,
          "items": [
            "bh.trimmer"
          ],
          "applies_to": {
            "bh_method": [
              "trim",
              "shave",
              "depilatory",
              "epilate",
              "wax",
              "ipl"
            ]
          },
          "how_to": [
            "Use a guard; trim dry hair against the direction of growth only with a guard on.",
            "Go slowly over curves; stretch skin gently by hand where needed.",
            "Clean the head and guard after use."
          ],
          "why": "Shortens hair without cutting at skin level, so lowest irritation risk.",
          "mistakes": [
            "Trimming without a guard on thin skin."
          ]
        },
        {
          "id": "bh.l1.shave",
          "title": "Shave",
          "frequency": {
            "type": "per_cycle",
            "table": "bodyhair.methods:shave"
          },
          "minutes": 10,
          "items": [
            "bh.razor",
            "bh.shave_gel"
          ],
          "applies_to": {
            "bh_method": [
              "shave"
            ]
          },
          "how_to": [
            "Shave at the end of a shower or after a warm damp cloth; trim long hair first.",
            "Apply moisturising gel; shave in the direction of growth; rinse the blade after each stroke.",
            "Don't stretch skin taut; avoid repeated passes over the same spot.",
            "Rinse, cool damp cloth, then moisturise."
          ],
          "why": "Soft hair and a with-the-grain stroke reduce razor bumps and ingrown hairs.",
          "mistakes": [
            "Dry shaving or shaving against the grain.",
            "Old blades (replace every 5–7 shaves).",
            "Leaving the razor wet in the shower."
          ],
          "src": [
            "S1",
            "S2"
          ]
        },
        {
          "id": "bh.l1.blade_log",
          "title": "Blade count",
          "frequency": {
            "type": "with_task",
            "task": "bh.l1.shave"
          },
          "minutes": 0,
          "items": [
            "bh.razor"
          ],
          "applies_to": {
            "bh_method": [
              "shave"
            ]
          },
          "how_to": [
            "App counts shaves per blade.",
            "At 5–7 shaves, prompt 'replace blade'; store the razor dry."
          ],
          "why": "Dull blades and wet storage increase irritation and bacteria.",
          "mistakes": [
            "Using one blade for weeks."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "bh.l1.aftercare",
          "title": "Aftercare",
          "frequency": {
            "type": "after_any",
            "tasks": [
              "bh.l1.shave",
              "bh.l3.depilatory",
              "bh.l3.epilate",
              "bh.l3.wax"
            ]
          },
          "minutes": 2,
          "items": [
            "bh.moisturiser"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Moisturise the area right after.",
            "Avoid fragranced products and tight friction-heavy clothing that day.",
            "Log any redness or bumps."
          ],
          "why": "Moisturiser reduces dryness and irritation after removal.",
          "mistakes": [
            "Applying fragranced products to freshly treated skin."
          ],
          "src": [
            "S2",
            "S3"
          ]
        }
      ]
    },
    {
      "level": 2,
      "name": "Ingrown prevention",
      "entry": {
        "track": "lifestyle",
        "phase": 2,
        "default_logged_days": 14
      },
      "tasks": [
        {
          "id": "bh.l2.exfoliate",
          "title": "Gentle exfoliation",
          "frequency": {
            "type": "times_per_week",
            "times": 2,
            "slot": "any"
          },
          "minutes": 5,
          "items": [
            "bh.exfoliant"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Use 1–2 times a week on areas prone to ingrown hairs.",
            "Not on the same day as removal or on broken skin.",
            "Moisturise straight after."
          ],
          "why": "Exfoliation helps prevent ingrown hairs, especially during regrowth.",
          "mistakes": [
            "Daily scrubbing.",
            "Exfoliating freshly waxed or shaved skin."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "bh.l2.ingrown_check",
          "title": "Ingrown / bump check",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "any"
          },
          "minutes": 2,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Log bumps per area (0 / few / many).",
            "'Many' twice in a row: suggest shaving less closely, a twin blade, more frequent shaving (every 2–3 days), or switching method.",
            "Do not pick or dig hairs out."
          ],
          "why": "Tracking shows which method or area causes problems.",
          "mistakes": [
            "Picking ingrown hairs.",
            "Ignoring persistent bumps (can scar; see a dermatologist)."
          ],
          "src": [
            "S1"
          ]
        },
        {
          "id": "bh.l2.direction_map",
          "title": "Map growth direction",
          "frequency": {
            "type": "once"
          },
          "minutes": 10,
          "items": [],
          "applies_to": {
            "bh_method": [
              "shave",
              "wax",
              "epilate"
            ]
          },
          "how_to": [
            "Pull skin taut briefly in front of a mirror to see which way hair lies per area.",
            "Record per area in the app (e.g. 'shins: down', 'chest: mixed')."
          ],
          "why": "Shaving with the grain needs the direction known per area.",
          "mistakes": [
            "Assuming all areas grow the same way."
          ],
          "src": [
            "S1"
          ]
        }
      ]
    },
    {
      "level": 3,
      "name": "Longer-lasting methods",
      "entry": {
        "track": "lifestyle",
        "phase": 3,
        "default_logged_days": 42
      },
      "tasks": [
        {
          "id": "bh.l3.patch",
          "title": "Patch test (depilatory, wax)",
          "frequency": {
            "type": "once_per_new_item",
            "duration_days": 2
          },
          "minutes": 5,
          "items": [],
          "applies_to": {
            "bh_method": [
              "depilatory",
              "wax"
            ]
          },
          "how_to": [
            "Apply a small amount to a small area as the pack directs.",
            "Wait the time stated on the pack and log any reaction.",
            "Any burning, redness or rash: don't use."
          ],
          "why": "Depilatories can burn or irritate skin; a patch test catches intolerance first.",
          "mistakes": [
            "Skipping it for a new brand."
          ],
          "src": [
            "S4"
          ]
        },
        {
          "id": "bh.l3.depilatory",
          "title": "Depilatory cream",
          "frequency": {
            "type": "per_cycle",
            "table": "bodyhair.methods:depilatory"
          },
          "minutes": 15,
          "items": [
            "bh.depilatory"
          ],
          "applies_to": {
            "bh_method": [
              "depilatory"
            ]
          },
          "how_to": [
            "Only on intact skin, the area named on the pack.",
            "Apply evenly; time it exactly as directed; never exceed.",
            "Remove, rinse thoroughly with lukewarm water, pat dry, moisturise."
          ],
          "why": "Dissolves the hair shaft at the surface; results last up to about 2 weeks.",
          "mistakes": [
            "Leaving it on longer than directed.",
            "Using it straight after shaving."
          ],
          "safety": "Stinging or burning: remove immediately and rinse.",
          "requires": [
            "patch_test_passed:bh.depilatory"
          ],
          "src": [
            "S3",
            "S4"
          ]
        },
        {
          "id": "bh.l3.epilate",
          "title": "Epilate",
          "frequency": {
            "type": "per_cycle",
            "table": "bodyhair.methods:epilate"
          },
          "minutes": 20,
          "items": [
            "bh.epilator"
          ],
          "applies_to": {
            "bh_method": [
              "epilate"
            ]
          },
          "how_to": [
            "Exfoliate the day before; skin clean and dry.",
            "Hold the epilator at 90°, move slowly against the growth direction.",
            "Cool compress, then moisturise."
          ],
          "why": "Pulls hair from the root, so regrowth takes weeks rather than days.",
          "mistakes": [
            "Rushing over the skin.",
            "Epilating irritated or broken skin."
          ],
          "src": [
            "S3"
          ]
        },
        {
          "id": "bh.l3.wax",
          "title": "Wax / sugar",
          "frequency": {
            "type": "per_cycle",
            "table": "bodyhair.methods:wax"
          },
          "minutes": 30,
          "items": [
            "bh.wax_kit"
          ],
          "applies_to": {
            "bh_method": [
              "wax"
            ]
          },
          "how_to": [
            "Test wax temperature on the inner wrist; it must not be hot enough to burn.",
            "Apply in the growth direction; remove fast against it, close to the skin.",
            "Press with your hand to ease discomfort; cool compress, moisturise."
          ],
          "why": "Removes hair from the root; regrowth after about 2–3 weeks.",
          "mistakes": [
            "Waxing irritated, sunburned or broken skin.",
            "Waxing while using retinoids."
          ],
          "safety": "Stop topical retinoids 3–4 weeks before waxing. Do not wax on oral isotretinoin or within 6–12 months of stopping it.",
          "requires": [
            "patch_test_passed:bh.wax_kit"
          ],
          "src": [
            "S4",
            "S5"
          ]
        }
      ]
    },
    {
      "level": 4,
      "name": "At-home IPL (optional)",
      "entry": {
        "track": "lifestyle",
        "phase": 4,
        "default_logged_days": 84
      },
      "tasks": [
        {
          "id": "bh.l4.ipl_suitability",
          "title": "IPL suitability check",
          "frequency": {
            "type": "once"
          },
          "minutes": 10,
          "items": [
            "bh.ipl"
          ],
          "applies_to": {
            "bh_method": [
              "ipl"
            ]
          },
          "how_to": [
            "Compare your skin tone and hair colour with the device's chart.",
            "Not suitable: dark brown or darker skin; light blond, red, grey or white hair (device won't work).",
            "No unprotected sun/tanning bed in the last 4 weeks (2 weeks for self-tan)."
          ],
          "why": "IPL heats pigment; dark skin absorbs more light, raising burn and pigment-change risk.",
          "mistakes": [
            "Overriding the device's skin sensor.",
            "Treating over tattoos or moles."
          ],
          "safety": "Dermatologists advise consulting a dermatologist before IPL because of burn, eye injury and pigment risks.",
          "src": [
            "S4",
            "S6"
          ]
        },
        {
          "id": "bh.l4.ipl_test",
          "title": "IPL skin test",
          "frequency": {
            "type": "once"
          },
          "minutes": 5,
          "items": [
            "bh.ipl"
          ],
          "applies_to": {
            "bh_method": [
              "ipl"
            ]
          },
          "how_to": [
            "Shave the area first.",
            "Run the device's skin test as the manual describes.",
            "Wait 24 hours; any reaction: stop."
          ],
          "why": "Checks the setting is tolerated before full sessions.",
          "mistakes": [
            "Starting a full session the same day."
          ],
          "requires": [
            "ipl_suitable"
          ],
          "src": [
            "S6"
          ]
        },
        {
          "id": "bh.l4.ipl_session",
          "title": "IPL session",
          "frequency": {
            "type": "per_cycle",
            "table": "bodyhair.ipl_schedule"
          },
          "minutes": 20,
          "items": [
            "bh.ipl"
          ],
          "applies_to": {
            "bh_method": [
              "ipl"
            ]
          },
          "how_to": [
            "Shave the area beforehand (not wax/epilate).",
            "Use the setting your skin test tolerated; wear eye protection if supplied.",
            "Treatment phase: every 2 weeks x4; then touch-ups every 4 weeks (example: Philips Lumea manual; follow your own device's manual)."
          ],
          "why": "Repeated treatments catch hairs in their growth phase.",
          "mistakes": [
            "Treating more often than the manual allows.",
            "Treating after sun exposure."
          ],
          "requires": [
            "ipl_test_passed"
          ],
          "src": [
            "S6"
          ]
        }
      ]
    }
  ]
}
```

## Methods and regrowth cycles

```json
{
  "block": "table",
  "id": "bodyhair.methods",
  "columns": [
    "method",
    "regrowth_days_min",
    "regrowth_days_max",
    "default_cycle_days",
    "notes",
    "src"
  ],
  "rows": [
    [
      "trim",
      3,
      7,
      7,
      "Regrowth range is an app default (trimming leaves hair above skin); not sourced.",
      []
    ],
    [
      "shave",
      1,
      3,
      2,
      "Shaving does not change hair thickness or growth rate.",
      [
        "S3"
      ]
    ],
    [
      "depilatory",
      7,
      14,
      10,
      "Results last up to 2 weeks.",
      [
        "S3"
      ]
    ],
    [
      "epilate",
      14,
      56,
      21,
      "Plucking/epilation: 2–8 weeks.",
      [
        "S3"
      ]
    ],
    [
      "wax",
      14,
      21,
      21,
      "Regrowth after 2–3 weeks; can be up to 8 weeks.",
      [
        "S4",
        "S5",
        "S3"
      ]
    ],
    [
      "ipl",
      null,
      null,
      14,
      "Not a regrowth cycle; follows bodyhair.ipl_schedule.",
      [
        "S6"
      ]
    ]
  ],
  "note": "default_cycle_days is when the generator schedules the next session; user-adjustable per area."
}
```

## IPL schedule (example device)

```json
{
  "block": "table",
  "id": "bodyhair.ipl_schedule",
  "rows": [
    {
      "phase": "treatment",
      "every_days": 14,
      "count": 4
    },
    {
      "phase": "touch_up",
      "every_days": 28,
      "count": null
    }
  ],
  "note": "From the Philips Lumea user manual (one device). Other devices differ; user should enter their device's schedule.",
  "src": [
    "S6"
  ]
}
```

Persistent razor bumps, infected follicles or scarring: see a dermatologist.

## Sources

- [S1] AAD: 6 razor bump prevention tips from dermatologists: https://www.aad.org/public/everyday-care/skin-care-basics/hair/razor-bump-prevention
- [S2] AAD: A dermatologist's top tips for a healthy beard (shaving and exfoliation tips): https://www.aad.org/public/everyday-care/skin-care-secrets/face/healthy-beard
- [S3] American Family Physician (2002): Removal of Unwanted Facial Hair (regrowth table): https://www.aafp.org/afp/2002/1115/p1907
- [S4] Canadian Dermatology Association: Hair Removal & Reduction: https://dermatology.ca/public-patients/diseases-conditions/hair-conditions/hair-removal/
- [S5] DermNet: Waxing: https://dermnetnz.org/topics/waxing
- [S6] Philips Lumea IPL user manual (PDF): https://www.documents.philips.com/assets/20260429/3d9041f8bcf24fe28cddb43b00a33e30.pdf

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "AAD: 6 razor bump prevention tips from dermatologists",
      "url": "https://www.aad.org/public/everyday-care/skin-care-basics/hair/razor-bump-prevention"
    },
    {
      "id": "S2",
      "title": "AAD: A dermatologist's top tips for a healthy beard (shaving and exfoliation tips)",
      "url": "https://www.aad.org/public/everyday-care/skin-care-secrets/face/healthy-beard"
    },
    {
      "id": "S3",
      "title": "American Family Physician (2002): Removal of Unwanted Facial Hair (regrowth table)",
      "url": "https://www.aafp.org/afp/2002/1115/p1907"
    },
    {
      "id": "S4",
      "title": "Canadian Dermatology Association: Hair Removal & Reduction",
      "url": "https://dermatology.ca/public-patients/diseases-conditions/hair-conditions/hair-removal/"
    },
    {
      "id": "S5",
      "title": "DermNet: Waxing",
      "url": "https://dermnetnz.org/topics/waxing"
    },
    {
      "id": "S6",
      "title": "Philips Lumea IPL user manual (PDF)",
      "url": "https://www.documents.philips.com/assets/20260429/3d9041f8bcf24fe28cddb43b00a33e30.pdf"
    }
  ]
}
```
