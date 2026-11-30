# Sexual wellness (non-explicit)

Sexual track, built-in content only. Scope: pelvic floor programme, a beat-counted interval structure for stamina/control sessions (parameters only; no countdown), recovery/rest, hygiene, and gear care by material. No sexual instructions, techniques or descriptions are included; everything else the spec lists for this track comes from user-authored protocol cards (IDEAS item 8). The session generator attaches a user card to the 'Active' interval if one is selected.

Overtraining and pain: more squeezing is not always better. An over-active pelvic floor can cause pelvic pain and urgency; relaxation (reverse Kegels) is part of every level. Stop on pain, pelvic or genital discomfort, leaking, or symptoms getting worse; see a GP or pelvic health physiotherapist.

```json
{
  "block": "programme",
  "id": "sexual-wellness",
  "track": "sexual",
  "title": "Sexual wellness"
}
```

## Items

```json
{
  "block": "items",
  "items": [
    {
      "id": "sw.mat",
      "name": "Mat or bed (lying position)",
      "category": "sexual-wellness",
      "track": "sexual",
      "min_phase": 1,
      "optional": false,
      "notes": "Virtual if a bed is used."
    },
    {
      "id": "sw.chair",
      "name": "Chair",
      "category": "sexual-wellness",
      "track": "sexual",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "sw.timer",
      "name": "In-app beat counter (BPM player)",
      "category": "sexual-wellness",
      "track": "sexual",
      "min_phase": 1,
      "optional": false,
      "notes": "Virtual. Id kept for stability; counts beats and rounds, no countdown."
    },
    {
      "id": "sw.mild_soap",
      "name": "Mild fragrance-free soap or toy cleaner",
      "category": "sexual-wellness",
      "track": "sexual",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "sw.towel",
      "name": "Clean towel",
      "category": "sexual-wellness",
      "track": "sexual",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "sw.pouches",
      "name": "Fabric storage pouches (one per item)",
      "category": "sexual-wellness",
      "track": "sexual",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "sw.lube_water",
      "name": "Water-based lubricant",
      "category": "sexual-wellness",
      "track": "sexual",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "sw.condoms",
      "name": "Condoms (for porous or shared gear)",
      "category": "sexual-wellness",
      "track": "sexual",
      "min_phase": 1,
      "optional": true
    },
    {
      "id": "sw.toy_wipes",
      "name": "Toy-safe wipes / spray",
      "category": "sexual-wellness",
      "track": "sexual",
      "min_phase": 2,
      "optional": true
    }
  ]
}
```

## Levels and tasks

```json
{
  "block": "levels",
  "programme": "sexual-wellness",
  "levels": [
    {
      "level": 1,
      "name": "Pelvic floor basics and care",
      "entry": {
        "track": "sexual",
        "phase": 1,
        "default_logged_days": 0
      },
      "tasks": [
        {
          "id": "sw.l1.pf_long",
          "title": "Pelvic floor: long holds",
          "frequency": {
            "type": "daily",
            "times": 3,
            "slot": "any"
          },
          "minutes": 3,
          "items": [
            "sw.chair"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Sit (leaning slightly forward) or lie down; buttocks, thighs and stomach relaxed.",
            "Squeeze and lift as if stopping wind and urine at once; keep breathing.",
            "Hold up to the time in the level table (max 10 s), then fully relax for the same time.",
            "Repeat up to the level's rep count (max 10)."
          ],
          "why": "Long holds build pelvic floor strength and endurance; coordination improves in 2–3 weeks, strength in about 4–6 months.",
          "mistakes": [
            "Holding the breath or pushing down.",
            "Squeezing buttocks or thighs.",
            "Not relaxing fully between reps."
          ],
          "safety": "Stop on pain, pelvic or genital discomfort, leaking, or symptoms getting worse; see a GP or pelvic health physiotherapist.",
          "src": [
            "S1"
          ]
        },
        {
          "id": "sw.l1.pf_quick",
          "title": "Pelvic floor: quick contractions",
          "frequency": {
            "type": "daily",
            "times": 3,
            "slot": "any"
          },
          "minutes": 1,
          "items": [
            "sw.chair"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Squeeze and lift quickly, then let go immediately.",
            "Fully relax before the next one; up to 10."
          ],
          "why": "Fast contractions train the quick response used when coughing or lifting.",
          "mistakes": [
            "Rushing so the muscle never fully relaxes."
          ],
          "safety": "Stop on pain, pelvic or genital discomfort, leaking, or symptoms getting worse; see a GP or pelvic health physiotherapist.",
          "src": [
            "S1"
          ]
        },
        {
          "id": "sw.l1.reverse",
          "title": "Reverse Kegel (relaxation breathing)",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "pm"
          },
          "minutes": 3,
          "items": [
            "sw.mat"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Child's pose (pillow under belly if needed) or lying on your back with knees supported.",
            "Breathe in low into the belly; let the pelvic floor soften and widen on each in-breath.",
            "Do not push or bear down; 2 minutes or 15 breaths."
          ],
          "why": "Lengthening/relaxing balances strengthening; an over-active pelvic floor can cause pain and urgency and is made worse by more Kegels.",
          "mistakes": [
            "Bearing down instead of letting go.",
            "Doing only squeezes and never relaxation."
          ],
          "safety": "Stop on pain, pelvic or genital discomfort, leaking, or symptoms getting worse; see a GP or pelvic health physiotherapist.",
          "src": [
            "S2"
          ]
        },
        {
          "id": "sw.l1.gear_care",
          "title": "Gear clean and store (after any use)",
          "frequency": {
            "type": "event",
            "on": "sexual_session_logged"
          },
          "minutes": 5,
          "items": [
            "sw.mild_soap",
            "sw.towel",
            "sw.pouches"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Clean by material using sexualwellness.gear_care.",
            "Dry completely.",
            "Store each item separately in a pouch, away from heat."
          ],
          "why": "Cleaning reduces bacterial and STI transmission; dry, separate storage prevents mould and material damage.",
          "mistakes": [
            "Storing damp.",
            "Porous items touching other materials."
          ],
          "src": [
            "S3"
          ]
        }
      ]
    },
    {
      "level": 2,
      "name": "Positions, function, hygiene",
      "entry": {
        "track": "sexual",
        "phase": 2,
        "default_logged_days": 14
      },
      "tasks": [
        {
          "id": "sw.l2.pf_positions",
          "title": "Pelvic floor: progress positions",
          "frequency": {
            "type": "daily",
            "times": 3,
            "slot": "any"
          },
          "minutes": 4,
          "items": [
            "sw.chair"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Do the level's long holds and quick contractions in standing positions: leaning forward on a counter, then leaning back against a wall.",
            "Then upright standing."
          ],
          "why": "Training in standing positions carries over to daily activity.",
          "mistakes": [
            "Moving to standing before holds are controlled while sitting."
          ],
          "safety": "Stop on pain, pelvic or genital discomfort, leaking, or symptoms getting worse; see a GP or pelvic health physiotherapist.",
          "replaces": "sw.l1.pf_long",
          "src": [
            "S1"
          ]
        },
        {
          "id": "sw.l2.functional",
          "title": "Brace before effort",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 0,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Tighten the pelvic floor before coughing, sneezing, lifting or standing up.",
            "Keep breathing through the effort."
          ],
          "why": "Supports the pelvic floor when abdominal pressure rises.",
          "mistakes": [
            "Holding the breath while lifting."
          ],
          "src": [
            "S1"
          ]
        },
        {
          "id": "sw.l2.hygiene",
          "title": "Hygiene routine",
          "frequency": {
            "type": "event",
            "on": "sexual_session_logged"
          },
          "minutes": 5,
          "items": [
            "sw.towel"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Wash hands before and after.",
            "Clean gear before and after use.",
            "Use a fresh condom on porous or shared items and when switching body areas."
          ],
          "why": "Reduces bacterial infection and STI transmission.",
          "mistakes": [
            "Sharing porous items without a condom."
          ],
          "src": [
            "S3"
          ]
        }
      ]
    },
    {
      "level": 3,
      "name": "Paced sessions and recovery",
      "entry": {
        "track": "sexual",
        "phase": 3,
        "default_logged_days": 42
      },
      "tasks": [
        {
          "id": "sw.l3.timer",
          "title": "Paced session (beat-counted intervals)",
          "frequency": {
            "type": "generator",
            "table": "sexualwellness.timer_templates"
          },
          "minutes": 20,
          "items": [
            "sw.timer"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "App picks a template for the current level (no repeat of yesterday's).",
            "The beat player counts Active and Pause beats each round at the bpm.library_rhythm tempo, then a cool-down of slow breaths (bpm.reverse_relax); counts go up and the session runs until you stop.",
            "Log completion, rounds completed, comfort 1–5, notes."
          ],
          "why": "Beat-counted intervals with planned pauses make stamina/control practice measurable without a clock.",
          "mistakes": [
            "Skipping pauses.",
            "Extending past the template when comfort is low."
          ],
          "safety": "End the session on pain or discomfort. Comfort ≤ 2 holds the template level (IDEAS item 9)."
        },
        {
          "id": "sw.l3.rest_day",
          "title": "Rest day",
          "frequency": {
            "type": "rule",
            "min_rest_days_per_week": 2
          },
          "minutes": 0,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "At least 2 days a week with no paced session (app default, adjustable).",
            "Pelvic floor basics may continue."
          ],
          "why": "Recovery days prevent overuse and soreness.",
          "mistakes": [
            "Daily long sessions."
          ]
        }
      ]
    },
    {
      "level": 4,
      "name": "Maintenance",
      "entry": {
        "track": "sexual",
        "phase": 4,
        "default_logged_days": 84
      },
      "tasks": [
        {
          "id": "sw.l4.pf_maintain",
          "title": "Pelvic floor maintenance",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 4,
          "items": [
            "sw.chair"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "One full set of long holds (10 x 10 s) and quick contractions daily.",
            "Mix positions."
          ],
          "why": "Gains are kept only with ongoing exercise.",
          "mistakes": [
            "Stopping completely once improved."
          ],
          "safety": "Stop on pain, pelvic or genital discomfort, leaking, or symptoms getting worse; see a GP or pelvic health physiotherapist.",
          "src": [
            "S1"
          ]
        },
        {
          "id": "sw.l4.gear_audit",
          "title": "Monthly gear audit",
          "frequency": {
            "type": "every_n_days",
            "n": 30
          },
          "minutes": 10,
          "items": [
            "sw.pouches"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Inspect each item for tears, stickiness, discolouration or smell.",
            "Replace porous items showing any of these; check lube compatibility."
          ],
          "why": "Damaged or degraded porous materials hold bacteria.",
          "mistakes": [
            "Keeping tacky or discoloured TPE/jelly items."
          ],
          "src": [
            "S3"
          ]
        }
      ]
    }
  ]
}
```

## Pelvic floor dose by level

```json
{
  "block": "table",
  "id": "sexualwellness.pelvic_floor_dose",
  "columns": [
    "level",
    "hold_s",
    "reps",
    "quick_reps",
    "sets_per_day",
    "positions"
  ],
  "rows": [
    [
      1,
      3,
      5,
      5,
      3,
      "lying or sitting leaning forward"
    ],
    [
      2,
      6,
      8,
      8,
      3,
      "sitting, leaning on counter, leaning back on wall"
    ],
    [
      3,
      8,
      10,
      10,
      3,
      "standing"
    ],
    [
      4,
      10,
      10,
      10,
      1,
      "mixed"
    ]
  ],
  "note": "Maximums (10 s hold, 10 reps, 3x/day) from NHS pelvic health guidance; the intermediate steps are app defaults. Advance a level's dose only if the previous dose is easy and pain-free.",
  "src": [
    "S1"
  ]
}
```

## Paced-session templates (beat-counted)

```json
{
  "block": "table",
  "id": "sexualwellness.timer_templates",
  "note": "Id kept for stability; these are beat-counted interval templates, not timers. Labels shown in UI: 'Active', 'Pause', 'Cool-down'. Active and Pause are counted in beats at the tempo of bpm_pattern (bpm.library_rhythm level); the cool-down is counted in slow breaths (bpm.reverse_relax, 10 beats per breath). Counts go up; nothing counts down; the session runs until the user stops. estimated_minutes is an estimate only. Content of the active interval comes from user-authored cards, never from the app. All figures are app defaults, not clinical.",
  "columns": [
    "id",
    "min_level",
    "bpm_pattern",
    "active_beats",
    "pause_beats",
    "rounds",
    "cooldown_breaths",
    "estimated_minutes"
  ],
  "rows": [
    [
      "t1",
      3,
      "bpm.library_rhythm.l3",
      128,
      64,
      3,
      12,
      11.3
    ],
    [
      "t2",
      3,
      "bpm.library_rhythm.l4",
      192,
      64,
      3,
      15,
      13.8
    ],
    [
      "t3",
      3,
      "bpm.library_rhythm.l4",
      256,
      96,
      3,
      15,
      18.0
    ],
    [
      "t4",
      4,
      "bpm.library_rhythm.l5",
      320,
      96,
      3,
      18,
      19.9
    ],
    [
      "t5",
      4,
      "bpm.library_rhythm.l6",
      384,
      128,
      4,
      18,
      28.6
    ],
    [
      "t6",
      4,
      "bpm.library_rhythm.l7",
      512,
      160,
      4,
      20,
      34.6
    ]
  ]
}
```

## Gear care by material

```json
{
  "block": "table",
  "id": "sexualwellness.gear_care",
  "columns": [
    "material",
    "porous",
    "clean",
    "sanitise",
    "storage",
    "notes"
  ],
  "rows": [
    [
      "silicone",
      false,
      "warm water + mild fragrance-free soap or toy cleaner",
      "non-motorised: boil 1–3 min; motorised: toy cleaner/sanitiser wipe",
      "dry, separate pouch",
      "Silicone-based lube can degrade silicone; use water-based."
    ],
    [
      "glass",
      false,
      "warm water + mild soap",
      "non-motorised: boil 1–3 min or sanitiser",
      "dry, padded pouch",
      "Inspect for chips; discard if chipped."
    ],
    [
      "stainless steel / metal",
      false,
      "warm water + mild soap",
      "boil 1–3 min or sanitiser",
      "dry, separate pouch",
      ""
    ],
    [
      "TPE / jelly / PVC / vinyl",
      true,
      "mild soap + water, dry well",
      "cannot be boiled; toy cleaner only",
      "separate from other materials, away from heat",
      "Use a condom if shared or for anal use; replace if colour or smell changes."
    ]
  ],
  "src": [
    "S3"
  ]
}
```

## Sources

- [S1] NHS Dynamic Health (Sheffield): Pelvic floor exercises for men: https://dynamichealth.nhs.uk/help-and-advice/pelvic-health/pelvic-floor-exercises-for-men/
- [S2] Physiotutors (pelvic floor physiotherapist V. Philip): Reverse Kegels: https://www.physiotutors.com/reverse-kegels/
- [S3] Quin (Queensland sexual health org): Sex toys – care, cleaning and safer play: https://www.quin.org.au/sex/sex-toys-care-cleaning-and-safer-play

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "NHS Dynamic Health (Sheffield): Pelvic floor exercises for men",
      "url": "https://dynamichealth.nhs.uk/help-and-advice/pelvic-health/pelvic-floor-exercises-for-men/"
    },
    {
      "id": "S2",
      "title": "Physiotutors (pelvic floor physiotherapist V. Philip): Reverse Kegels",
      "url": "https://www.physiotutors.com/reverse-kegels/"
    },
    {
      "id": "S3",
      "title": "Quin (Queensland sexual health org): Sex toys – care, cleaning and safer play",
      "url": "https://www.quin.org.au/sex/sex-toys-care-cleaning-and-safer-play"
    }
  ]
}
```
