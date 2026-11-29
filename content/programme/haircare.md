# Haircare, growth and styling

Lifestyle track. Branches by `hair_type` (straight, wavy, curly, coily) and `length_goal` (keep_short, chin, shoulder, long). Frequency type `by_branch` reads the named table; `with_task` runs on the same day as another task.

```json
{
  "block": "programme",
  "id": "haircare",
  "track": "lifestyle",
  "title": "Haircare",
  "branch_key": "hair_type",
  "branches": [
    "straight",
    "wavy",
    "curly",
    "coily"
  ],
  "secondary_branch_key": "length_goal",
  "secondary_branches": [
    "keep_short",
    "chin",
    "shoulder",
    "long"
  ]
}
```

## Items

```json
{
  "block": "items",
  "items": [
    {
      "id": "hair.shampoo",
      "name": "Shampoo for your hair type",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "hair.conditioner",
      "name": "Conditioner",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "hair.widetooth_comb",
      "name": "Wide-tooth comb",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "hair.towel_tshirt",
      "name": "Microfibre towel or cotton T-shirt",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "hair.tape",
      "name": "Tape measure (soft)",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false,
      "notes": "For monthly length logs."
    },
    {
      "id": "hair.heat_protect",
      "name": "Heat protectant",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": false
    },
    {
      "id": "hair.dryer",
      "name": "Hair dryer with low/medium setting",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": true
    },
    {
      "id": "hair.flat_iron",
      "name": "Flat iron (adjustable heat)",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true
    },
    {
      "id": "hair.curl_iron",
      "name": "Curling iron or wand",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true
    },
    {
      "id": "hair.leave_in",
      "name": "Leave-in conditioner",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": true,
      "notes": "Useful for wavy/curly/coily."
    },
    {
      "id": "hair.clips",
      "name": "Clips, slides, soft headbands",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": false,
      "notes": "Grow-out awkward stages."
    },
    {
      "id": "hair.soft_ties",
      "name": "Soft hair ties (no metal)",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": false
    },
    {
      "id": "hair.styling_light",
      "name": "Light styling product (cream, mousse or texture spray)",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 4,
      "optional": true
    },
    {
      "id": "hair.round_brush",
      "name": "Round brush",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 4,
      "optional": true
    },
    {
      "id": "hair.diffuser",
      "name": "Diffuser attachment",
      "category": "haircare",
      "track": "lifestyle",
      "min_phase": 4,
      "optional": true,
      "notes": "Wavy/curly/coily."
    }
  ]
}
```

## Levels and tasks

```json
{
  "block": "levels",
  "programme": "haircare",
  "levels": [
    {
      "level": 1,
      "name": "Wash, condition, measure",
      "entry": {
        "track": "lifestyle",
        "phase": 1,
        "default_logged_days": 0
      },
      "tasks": [
        {
          "id": "hair.l1.wash",
          "title": "Wash (scalp-focused)",
          "frequency": {
            "type": "by_branch",
            "table": "haircare.wash_frequency"
          },
          "minutes": 5,
          "items": [
            "hair.shampoo"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Wet hair thoroughly.",
            "Massage shampoo into the scalp, not the lengths.",
            "Rinse fully; lengths get cleaned by the run-off."
          ],
          "why": "Cleans oil and build-up from the scalp without over-drying the lengths.",
          "mistakes": [
            "Scrubbing shampoo through the ends.",
            "Washing dry/curly hair daily."
          ],
          "src": [
            "S1"
          ]
        },
        {
          "id": "hair.l1.condition",
          "title": "Condition",
          "frequency": {
            "type": "with_task",
            "task": "hair.l1.wash"
          },
          "minutes": 3,
          "items": [
            "hair.conditioner"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Straight/fine: apply to the ends only.",
            "Wavy/curly/coily or dry: apply along the whole length.",
            "Rinse (or leave a little in if curly/coily and dry)."
          ],
          "why": "Conditioner moisturises and detangles.",
          "mistakes": [
            "Putting heavy conditioner on the roots of fine hair."
          ],
          "src": [
            "S1"
          ]
        },
        {
          "id": "hair.l1.dry_gently",
          "title": "Dry gently",
          "frequency": {
            "type": "with_task",
            "task": "hair.l1.wash"
          },
          "minutes": 3,
          "items": [
            "hair.towel_tshirt"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Wrap or squeeze hair in a towel or T-shirt.",
            "Do not rub.",
            "Let it partly air-dry before any styling."
          ],
          "why": "Wet hair breaks more easily; rubbing roughens it.",
          "mistakes": [
            "Rubbing hard with a terry towel."
          ],
          "src": [
            "S1",
            "S2"
          ]
        },
        {
          "id": "hair.l1.detangle",
          "title": "Detangle",
          "frequency": {
            "type": "with_task",
            "task": "hair.l1.wash"
          },
          "minutes": 3,
          "items": [
            "hair.widetooth_comb"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Curly/coily: comb in the shower with conditioner still in.",
            "Straight/wavy: let hair dry a bit first.",
            "Start at the ends and work upward."
          ],
          "why": "Working ends-first removes knots with less breakage.",
          "mistakes": [
            "Brushing wet straight hair from the roots.",
            "100-strokes brushing."
          ],
          "src": [
            "S1",
            "S2"
          ]
        },
        {
          "id": "hair.l1.length_log",
          "title": "Log length (monthly)",
          "frequency": {
            "type": "every_n_days",
            "n": 30
          },
          "minutes": 2,
          "items": [
            "hair.tape"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Measure from the same point each time (e.g. crown to tip of the longest front section, or nape to tip).",
            "Log cm; add a photo (local only)."
          ],
          "why": "Scalp hair grows about 1.25 cm (half an inch) a month on average; logs drive goal ETAs.",
          "mistakes": [
            "Measuring from different points each month."
          ],
          "src": [
            "S3"
          ]
        }
      ]
    },
    {
      "level": 2,
      "name": "Protect",
      "entry": {
        "track": "lifestyle",
        "phase": 2,
        "default_logged_days": 14
      },
      "tasks": [
        {
          "id": "hair.l2.heat_protect",
          "title": "Heat protection before any hot tool",
          "frequency": {
            "type": "with_task",
            "task": "hair.l2.blowdry"
          },
          "minutes": 1,
          "items": [
            "hair.heat_protect"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Apply heat protectant evenly to damp or dry lengths.",
            "Use low or medium settings only."
          ],
          "why": "Excess heat damages hair of every type.",
          "mistakes": [
            "Skipping protectant for a 'quick' touch-up.",
            "Using the hottest setting."
          ],
          "src": [
            "S1"
          ]
        },
        {
          "id": "hair.l2.blowdry",
          "title": "Low-heat blow-dry (optional)",
          "frequency": {
            "type": "times_per_week",
            "times": 3,
            "slot": "any"
          },
          "minutes": 10,
          "items": [
            "hair.dryer",
            "hair.heat_protect"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Air-dry partly first.",
            "Low/medium heat, nozzle pointing down the hair shaft.",
            "Stop while hair is very slightly damp."
          ],
          "why": "Less time under heat, less damage; fewer blow-dries a week also helps.",
          "mistakes": [
            "Blow-drying soaking-wet hair on high."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "hair.l2.tension_check",
          "title": "Tension-style rotation",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "any"
          },
          "minutes": 1,
          "items": [
            "hair.soft_ties"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Log days in tight ponytails, braids or extensions this week.",
            "If tight styles were worn most days, use loose styles next week (threshold is an app default, adjustable)."
          ],
          "why": "Constant pulling causes breakage and can cause permanent hair loss.",
          "mistakes": [
            "Same tight ponytail every day."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "hair.l2.leave_in",
          "title": "Leave-in conditioner",
          "frequency": {
            "type": "with_task",
            "task": "hair.l1.wash"
          },
          "minutes": 1,
          "items": [
            "hair.leave_in"
          ],
          "applies_to": {
            "hair_type": [
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Apply a small amount to damp lengths.",
            "Scrunch (wavy/curly) or smooth (coily) through."
          ],
          "why": "Extra moisture for textured hair, which tends to be drier.",
          "mistakes": [
            "Using too much, which weighs hair down."
          ]
        }
      ]
    },
    {
      "level": 3,
      "name": "Grow-out management and tools",
      "entry": {
        "track": "lifestyle",
        "phase": 3,
        "default_logged_days": 42
      },
      "tasks": [
        {
          "id": "hair.l3.trim",
          "title": "Trim / dusting appointment",
          "frequency": {
            "type": "by_branch",
            "table": "haircare.trim_by_goal"
          },
          "minutes": 45,
          "items": [],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Book a trim at the interval set by your length goal.",
            "Ask for ends only (dusting) while growing out; say the target shape (e.g. 'growing to shoulder length, keep layers soft')."
          ],
          "why": "Removes split ends so they don't travel up while length is kept.",
          "mistakes": [
            "Skipping trims entirely while growing, then losing more length later.",
            "Letting a stylist take more than the agreed amount."
          ],
          "safety": "Interval is a stylist convention, not a clinical figure; adjust freely."
        },
        {
          "id": "hair.l3.awkward_style",
          "title": "Grow-out stage styling",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "am"
          },
          "minutes": 5,
          "items": [
            "hair.clips"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Check the current stage in haircare.growout_stages.",
            "Use that stage's suggested style (tuck, clip, slide, soft headband)."
          ],
          "why": "Covers the stages where the cut has lost shape but length isn't there yet.",
          "mistakes": [
            "Cutting it all off at the ear-length stage."
          ]
        },
        {
          "id": "hair.l3.flat_iron",
          "title": "Flat iron (max every other day)",
          "frequency": {
            "type": "every_n_days",
            "n": 2,
            "slot": "any"
          },
          "minutes": 10,
          "items": [
            "hair.flat_iron",
            "hair.heat_protect"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Hair fully dry; heat protectant applied.",
            "Low/medium heat.",
            "One slow pass per section."
          ],
          "why": "Dermatologists advise flat irons only on dry hair, low/medium heat, no more than every other day.",
          "mistakes": [
            "Ironing damp hair.",
            "Multiple passes on the same section."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "hair.l3.curl_iron",
          "title": "Curling iron (1–2 seconds per section)",
          "frequency": {
            "type": "times_per_week",
            "times": 2,
            "slot": "any"
          },
          "minutes": 10,
          "items": [
            "hair.curl_iron",
            "hair.heat_protect"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Hair dry; heat protectant applied.",
            "Wrap a section and hold only 1–2 seconds.",
            "Let curls cool before touching."
          ],
          "why": "Short contact limits heat damage.",
          "mistakes": [
            "Holding the iron for long counts."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "hair.l3.scalp_check",
          "title": "Scalp check",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "any"
          },
          "minutes": 2,
          "items": [],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Check for flakes, itch, redness or unusual shedding.",
            "Flakes: try washing more often or a conditioner/scalp moisturiser for your type.",
            "Unusual shedding or patches: see a doctor."
          ],
          "why": "Flakes often come from washing too rarely or the wrong conditioner.",
          "mistakes": [
            "Self-treating hair loss."
          ],
          "safety": "Any hair loss question: see a doctor.",
          "src": [
            "S1"
          ]
        }
      ]
    },
    {
      "level": 4,
      "name": "Styling",
      "entry": {
        "track": "lifestyle",
        "phase": 4,
        "default_logged_days": 84
      },
      "tasks": [
        {
          "id": "hair.l4.style_practice",
          "title": "Style practice (by length and type)",
          "frequency": {
            "type": "times_per_week",
            "times": 3,
            "slot": "any"
          },
          "minutes": 15,
          "items": [],
          "items_any": [
            "hair.round_brush",
            "hair.diffuser",
            "hair.styling_light",
            "hair.flat_iron",
            "hair.curl_iron"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Pick the style for your branch from haircare.styles.",
            "Do it once fully, then log a photo.",
            "Repeat until it takes under 10 minutes."
          ],
          "why": "Repetition makes a chosen style quick enough for daily use.",
          "mistakes": [
            "Practising a style that needs high heat every day."
          ]
        },
        {
          "id": "hair.l4.product_light",
          "title": "Light styling product",
          "frequency": {
            "type": "with_task",
            "task": "hair.l4.style_practice"
          },
          "minutes": 2,
          "items": [
            "hair.styling_light"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Apply a small amount to damp or dry lengths.",
            "Style with fingers rather than a comb after applying."
          ],
          "why": "Combing through long-hold products can break hair.",
          "mistakes": [
            "Heavy long-hold products combed through daily."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "hair.l4.quarterly_review",
          "title": "Quarterly hair review",
          "frequency": {
            "type": "every_n_days",
            "n": 90
          },
          "minutes": 10,
          "items": [
            "hair.tape"
          ],
          "applies_to": {
            "hair_type": [
              "straight",
              "wavy",
              "curly",
              "coily"
            ]
          },
          "how_to": [
            "Compare length log against the goal ETA.",
            "Note breakage or dryness and adjust wash frequency or heat use."
          ],
          "why": "Keeps the routine matched to the current length and condition.",
          "mistakes": [
            "Changing everything at once."
          ]
        }
      ]
    }
  ]
}
```

## Tables

### Wash frequency defaults

```json
{
  "block": "table",
  "id": "haircare.wash_frequency",
  "columns": [
    "hair_type",
    "scalp",
    "default_frequency"
  ],
  "rows": [
    [
      "straight",
      "oily",
      {
        "type": "daily"
      }
    ],
    [
      "straight",
      "normal",
      {
        "type": "every_n_days",
        "n": 2
      }
    ],
    [
      "wavy",
      "any",
      {
        "type": "every_n_days",
        "n": 3
      }
    ],
    [
      "curly",
      "any",
      {
        "type": "times_per_week",
        "times": 1
      }
    ],
    [
      "coily",
      "any",
      {
        "type": "every_n_days",
        "n": 10
      }
    ]
  ],
  "note": "Defaults. AAD: wash by how oily the scalp gets; dry/curly/coily hair when needed, at least every 2–3 weeks. User can change."
}
```

### Trim interval by length goal

```json
{
  "block": "table",
  "id": "haircare.trim_by_goal",
  "columns": [
    "length_goal",
    "trim_every_days",
    "what"
  ],
  "rows": [
    [
      "keep_short",
      35,
      "full cut to maintain shape"
    ],
    [
      "chin",
      70,
      "dusting + shape"
    ],
    [
      "shoulder",
      84,
      "dusting only"
    ],
    [
      "long",
      98,
      "dusting only"
    ]
  ],
  "note": "Stylist convention, not sourced; user-adjustable."
}
```

### Grow-out stages

```json
{
  "block": "table",
  "id": "haircare.growout_stages",
  "columns": [
    "stage",
    "approx_length_front_cm",
    "what_it_looks_like",
    "style_options"
  ],
  "rows": [
    [
      "1_short_shag",
      "5-10",
      "sides puff out, back covers nape",
      "texture product, push fringe to one side, trim the nape to keep it neat"
    ],
    [
      "2_ear_length",
      "10-15",
      "sides hit the ears, back flips",
      "tuck behind ears, small slides at temples, curtain fringe"
    ],
    [
      "3_chin",
      "15-22",
      "bob shape, front falls in face",
      "half-up clip, soft headband, side part"
    ],
    [
      "4_shoulder",
      "22-30",
      "ends flip on shoulders",
      "low loose ponytail or claw clip, ends tucked; soft waves"
    ],
    [
      "5_past_shoulder",
      "30+",
      "length established",
      "layers to keep shape; loose braids (not tight)"
    ]
  ],
  "note": "Length bands are approximate and depend on head size and measuring point; the app uses the user's own length log."
}
```

### Styles by type and length

```json
{
  "block": "table",
  "id": "haircare.styles",
  "columns": [
    "hair_type",
    "length",
    "style",
    "tools"
  ],
  "rows": [
    [
      "straight",
      "short",
      "soft textured crop pushed forward",
      "hair.styling_light"
    ],
    [
      "straight",
      "chin+",
      "round-brush blow-dry with ends turned in",
      "hair.round_brush;hair.dryer"
    ],
    [
      "wavy",
      "any",
      "scrunched air-dry or diffused waves",
      "hair.leave_in;hair.diffuser"
    ],
    [
      "curly",
      "any",
      "defined curls: product on wet hair, diffuse on low, no brushing dry",
      "hair.leave_in;hair.diffuser"
    ],
    [
      "coily",
      "any",
      "moisturised twist-out or wash-and-go; brush/comb only when wet",
      "hair.leave_in"
    ],
    [
      "any",
      "shoulder+",
      "loose low bun or claw clip",
      "hair.clips"
    ]
  ]
}
```

### Growth model

```json
{
  "block": "table",
  "id": "haircare.growth_model",
  "rows": [
    {
      "cm_per_month": 1.25,
      "estimate": true,
      "note": "Average scalp hair growth ~half an inch (1.25 cm) a month; varies by person and slows with age. ETA = (target_cm - current_cm) / 1.25, recalculated from the user's own logs once 3+ monthly measurements exist.",
      "src": [
        "S3"
      ]
    }
  ]
}
```

Hair loss, thinning or medication for hair: see a doctor. The app gives no advice on it.

## Sources

- [S1] AAD: Tips for healthy hair: https://www.aad.org/public/everyday-care/hair-scalp-care/hair/healthy-hair-tips
- [S2] AAD: Hair styling without damage: https://www.aad.org/public/diseases/hair-loss/hair-care/styling
- [S3] Johns Hopkins Medicine: Hair Loss (facts about normal hair growth): https://www.hopkinsmedicine.org/health/conditions-and-diseases/hair-loss

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "AAD: Tips for healthy hair",
      "url": "https://www.aad.org/public/everyday-care/hair-scalp-care/hair/healthy-hair-tips"
    },
    {
      "id": "S2",
      "title": "AAD: Hair styling without damage",
      "url": "https://www.aad.org/public/diseases/hair-loss/hair-care/styling"
    },
    {
      "id": "S3",
      "title": "Johns Hopkins Medicine: Hair Loss (facts about normal hair growth)",
      "url": "https://www.hopkinsmedicine.org/health/conditions-and-diseases/hair-loss"
    }
  ]
}
```
