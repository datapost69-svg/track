# Skincare

Lifestyle track. Branches by `skin_type` (questionnaire `q.skin_type`). Level 1–2 build the cleanse/moisturise/SPF base; level 3 introduces one active at a time behind a patch-test gate; level 4 ramps and reviews. Rules the generator enforces: one new active per 30 days, patch test before any new product, no retinoid and acid on the same night, any logged irritation pauses actives.

Event frequency: `{"type":"event","on":"fitness_session_logged"}` adds the task on days a fitness session is logged. `once_per_new_item` runs when an item first becomes available.

```json
{
  "block": "programme",
  "id": "skincare",
  "track": "lifestyle",
  "title": "Skincare",
  "branch_key": "skin_type",
  "branches": [
    "dry",
    "oily",
    "combination",
    "sensitive",
    "normal"
  ]
}
```

## Items

```json
{
  "block": "items",
  "items": [
    {
      "id": "skin.cleanser_gentle",
      "name": "Gentle cleanser (non-abrasive, alcohol-free, for your skin type)",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false,
      "notes": "Oily: gentle foaming, oil-free. Dry: hydrating, fragrance-free. Sensitive: creamy, soap-free, fragrance-free."
    },
    {
      "id": "skin.moisturiser",
      "name": "Moisturiser for your skin type",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false,
      "notes": "Dry: cream or ointment. Oily: gel or oil-free lotion. Normal: lotion. Combination: lotion on dry areas only. Sensitive: fragrance-free."
    },
    {
      "id": "skin.spf30",
      "name": "Broad-spectrum SPF 30+ sunscreen, water resistant",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false,
      "notes": "Oily/sensitive: mineral (zinc oxide / titanium dioxide), fragrance-free."
    },
    {
      "id": "skin.towel_soft",
      "name": "Soft clean face towel",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "skin.body_moisturiser",
      "name": "Body moisturiser",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": false
    },
    {
      "id": "skin.lip_spf",
      "name": "Lip balm with SPF",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": true
    },
    {
      "id": "skin.blotting_papers",
      "name": "Blotting papers",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": true,
      "notes": "Oily/combination."
    },
    {
      "id": "skin.makeup_remover",
      "name": "Gentle makeup remover",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": true,
      "notes": "Only if makeup is worn."
    },
    {
      "id": "skin.vitc_serum",
      "name": "Vitamin C serum (AM)",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true
    },
    {
      "id": "skin.retinoid_low",
      "name": "Lowest-strength retinol or OTC adapalene (PM)",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true,
      "notes": "Not for use during pregnancy. Dry, sensitive or very red skin: ask a dermatologist first."
    },
    {
      "id": "skin.bha_aha",
      "name": "Salicylic / glycolic acid product",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true,
      "notes": "Oily/combination only by default."
    },
    {
      "id": "skin.ceramide_moist",
      "name": "Ceramide or hyaluronic acid moisturiser",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true,
      "notes": "Dry/sensitive upgrade."
    },
    {
      "id": "skin.notebook",
      "name": "Product log (in-app)",
      "category": "skincare",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false,
      "notes": "Virtual item; always available."
    }
  ]
}
```

## Levels and tasks

```json
{
  "block": "levels",
  "programme": "skincare",
  "levels": [
    {
      "level": 1,
      "name": "Base: cleanse, moisturise, SPF",
      "entry": {
        "track": "lifestyle",
        "phase": 1,
        "default_logged_days": 0
      },
      "tasks": [
        {
          "id": "skin.l1.cleanse_am",
          "title": "Cleanse (morning)",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "am"
          },
          "minutes": 2,
          "items": [
            "skin.cleanser_gentle",
            "skin.towel_soft"
          ],
          "applies_to": {
            "skin_type": [
              "dry",
              "oily",
              "combination",
              "sensitive",
              "normal"
            ]
          },
          "how_to": [
            "Wet face with lukewarm water.",
            "Apply cleanser with fingertips; no cloth or sponge.",
            "Rinse with lukewarm water; pat dry, leave slightly damp."
          ],
          "why": "Removes oil and debris without stripping; damp skin takes moisturiser better.",
          "mistakes": [
            "Scrubbing or using hot water.",
            "Using bar soap or alcohol-based cleansers."
          ],
          "src": [
            "S3",
            "S4"
          ]
        },
        {
          "id": "skin.l1.cleanse_pm",
          "title": "Cleanse (evening)",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "pm"
          },
          "minutes": 2,
          "items": [
            "skin.cleanser_gentle",
            "skin.towel_soft"
          ],
          "applies_to": {
            "skin_type": [
              "dry",
              "oily",
              "combination",
              "sensitive",
              "normal"
            ]
          },
          "how_to": [
            "Remove makeup or sunscreen first if worn.",
            "Cleanse with fingertips and lukewarm water.",
            "Pat dry."
          ],
          "why": "Clears the day's sunscreen, sweat and oil before night products.",
          "mistakes": [
            "Sleeping in makeup.",
            "Washing more than twice a day plus after sweating."
          ],
          "src": [
            "S3",
            "S5"
          ]
        },
        {
          "id": "skin.l1.moisturise",
          "title": "Moisturise",
          "frequency": {
            "type": "daily",
            "times": 2,
            "slot": "any"
          },
          "minutes": 1,
          "items": [
            "skin.moisturiser"
          ],
          "applies_to": {
            "skin_type": [
              "dry",
              "oily",
              "combination",
              "sensitive",
              "normal"
            ]
          },
          "how_to": [
            "Apply right after cleansing while skin is damp.",
            "Combination: dry areas only, skip the T-zone (forehead, nose, chin).",
            "Oily: thin layer of gel or oil-free lotion."
          ],
          "why": "Moisturiser traps water in the skin and reduces water loss.",
          "mistakes": [
            "Skipping it on oily skin.",
            "Using a heavy cream on an oily T-zone."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "skin.l1.spf",
          "title": "Sunscreen SPF 30+",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "am"
          },
          "minutes": 1,
          "items": [
            "skin.spf30"
          ],
          "applies_to": {
            "skin_type": [
              "dry",
              "oily",
              "combination",
              "sensitive",
              "normal"
            ]
          },
          "how_to": [
            "Apply as the last skincare step, before makeup.",
            "Cover face, ears, neck and any skin clothing won't cover.",
            "Apply about 15 minutes before going outside; reapply every 2 hours outdoors and after sweating."
          ],
          "why": "Broad-spectrum SPF 30+ protects against UVA and UVB, sunburn and early skin ageing.",
          "mistakes": [
            "Relying on makeup SPF.",
            "Skipping it on cloudy days or short trips out."
          ],
          "src": [
            "S1",
            "S5"
          ]
        }
      ]
    },
    {
      "level": 2,
      "name": "Consistency",
      "entry": {
        "track": "lifestyle",
        "phase": 2,
        "default_logged_days": 14
      },
      "tasks": [
        {
          "id": "skin.l2.post_sweat",
          "title": "Cleanse after sweating",
          "frequency": {
            "type": "event",
            "on": "fitness_session_logged"
          },
          "minutes": 2,
          "items": [
            "skin.cleanser_gentle"
          ],
          "applies_to": {
            "skin_type": [
              "dry",
              "oily",
              "combination",
              "sensitive",
              "normal"
            ]
          },
          "how_to": [
            "Cleanse as soon as practical after a workout.",
            "Moisturise afterwards."
          ],
          "why": "Sweat left on skin irritates it.",
          "mistakes": [
            "Waiting hours, or wiping with a gym towel only."
          ],
          "src": [
            "S3"
          ]
        },
        {
          "id": "skin.l2.body_moist",
          "title": "Body moisturiser after shower",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 2,
          "items": [
            "skin.body_moisturiser"
          ],
          "applies_to": {
            "skin_type": [
              "dry",
              "oily",
              "combination",
              "sensitive",
              "normal"
            ]
          },
          "how_to": [
            "Pat skin partly dry after showering.",
            "Apply to damp skin within a few minutes."
          ],
          "why": "Damp skin holds the moisturiser's water better.",
          "mistakes": [
            "Applying to fully dry skin hours later."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "skin.l2.blot",
          "title": "Blot shine (midday, optional)",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 1,
          "items": [
            "skin.blotting_papers"
          ],
          "applies_to": {
            "skin_type": [
              "oily",
              "combination"
            ]
          },
          "how_to": [
            "Press a blotting paper on oily areas for a few seconds.",
            "Lift off; do not rub."
          ],
          "why": "Absorbs surface oil without adding product.",
          "mistakes": [
            "Rubbing, which spreads oil."
          ],
          "src": [
            "S6"
          ]
        },
        {
          "id": "skin.l2.hands_off",
          "title": "Hands-off check",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 0,
          "items": [
            "skin.notebook"
          ],
          "applies_to": {
            "skin_type": [
              "dry",
              "oily",
              "combination",
              "sensitive",
              "normal"
            ]
          },
          "how_to": [
            "Touch the face only to cleanse or apply products, with clean hands.",
            "Log yes/no at the end of the day."
          ],
          "why": "Touching spreads oil, dirt and bacteria.",
          "mistakes": [
            "Picking at spots."
          ],
          "src": [
            "S6"
          ]
        },
        {
          "id": "skin.l2.weekly_review",
          "title": "Weekly routine review",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "any"
          },
          "minutes": 3,
          "items": [
            "skin.notebook"
          ],
          "applies_to": {
            "skin_type": [
              "dry",
              "oily",
              "combination",
              "sensitive",
              "normal"
            ]
          },
          "how_to": [
            "Log any redness, itch, stinging or new breakouts.",
            "If a product stings or burns, mark it 'stopped'.",
            "Do not add a new product this week if anything reacted."
          ],
          "why": "A routine has to be adjustable; irritating products are dropped straight away.",
          "mistakes": [
            "Adding several new products at once."
          ],
          "src": [
            "S5",
            "S7"
          ]
        }
      ]
    },
    {
      "level": 3,
      "name": "First active (one at a time)",
      "entry": {
        "track": "lifestyle",
        "phase": 3,
        "default_logged_days": 42
      },
      "tasks": [
        {
          "id": "skin.l3.patch_test",
          "title": "Patch test new product",
          "frequency": {
            "type": "once_per_new_item",
            "duration_days": 10
          },
          "minutes": 1,
          "items": [
            "skin.notebook"
          ],
          "applies_to": {
            "skin_type": [
              "dry",
              "oily",
              "combination",
              "sensitive",
              "normal"
            ]
          },
          "how_to": [
            "Apply the product to a quarter-sized spot on the inner arm or elbow crease.",
            "Twice a day for 7–10 days, normal amount; rinse-off products stay on 5 minutes.",
            "Log reaction daily (none / red / itchy / swollen).",
            "Reaction: wash off, stop, cool compress or petroleum jelly. No reaction: product unlocks."
          ],
          "why": "Predicts irritation or allergy before the product goes on the face.",
          "mistakes": [
            "Testing on the face first.",
            "Testing two products on the same spot."
          ],
          "safety": "Severe reaction not relieved by a cool compress: see a dermatologist.",
          "src": [
            "S7"
          ]
        },
        {
          "id": "skin.l3.vitc",
          "title": "Vitamin C serum (morning)",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "am"
          },
          "minutes": 1,
          "items": [
            "skin.vitc_serum"
          ],
          "applies_to": {
            "skin_type": [
              "normal",
              "oily",
              "combination",
              "dry"
            ]
          },
          "how_to": [
            "Apply after cleansing.",
            "Let it absorb, then moisturiser and sunscreen."
          ],
          "why": "Vitamin C can reduce dark spots and visible ageing.",
          "mistakes": [
            "Introducing it in the same month as another active."
          ],
          "requires": [
            "patch_test_passed:skin.vitc_serum",
            "no_other_active_started_within_days:30"
          ],
          "src": [
            "S5"
          ]
        },
        {
          "id": "skin.l3.retinoid_start",
          "title": "Retinoid: start (2–3 nights a week)",
          "frequency": {
            "type": "every_n_days",
            "n": 3,
            "slot": "pm"
          },
          "minutes": 2,
          "items": [
            "skin.retinoid_low",
            "skin.moisturiser"
          ],
          "applies_to": {
            "skin_type": [
              "normal",
              "oily",
              "combination"
            ]
          },
          "how_to": [
            "Cleanse; wait 20–30 minutes until skin is fully dry.",
            "Pea-sized amount spread thin over the whole face; avoid eyes, nostrils and mouth corners.",
            "Moisturise after (or before, if drying).",
            "Sunscreen every morning while using it."
          ],
          "why": "Retinoids speed up skin cell turnover; starting slowly limits redness and peeling.",
          "mistakes": [
            "Starting with a strong prescription retinoid or nightly use.",
            "Using it on the same night as acids or scrubs.",
            "Expecting results inside 6 weeks."
          ],
          "safety": "Stop if redness or peeling persists; restart less often once settled. Not during pregnancy. Stop 3–4 weeks before waxing.",
          "requires": [
            "patch_test_passed:skin.retinoid_low",
            "no_other_active_started_within_days:30"
          ],
          "src": [
            "S8",
            "S5",
            "S9"
          ]
        },
        {
          "id": "skin.l3.barrier",
          "title": "Barrier moisturiser upgrade",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "pm"
          },
          "minutes": 1,
          "items": [
            "skin.ceramide_moist"
          ],
          "applies_to": {
            "skin_type": [
              "dry",
              "sensitive"
            ]
          },
          "how_to": [
            "Replace the evening moisturiser with a ceramide or hyaluronic acid one.",
            "Apply to damp skin."
          ],
          "why": "Ceramides and hyaluronic acid help skin hold water.",
          "mistakes": [
            "Exfoliating dry, peeling skin instead of moisturising it."
          ],
          "requires": [
            "patch_test_passed:skin.ceramide_moist"
          ],
          "replaces": "skin.l1.moisturise",
          "src": [
            "S2"
          ]
        },
        {
          "id": "skin.l3.acid_weekly",
          "title": "Acid exfoliant (1x a week)",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "pm"
          },
          "minutes": 2,
          "items": [
            "skin.bha_aha"
          ],
          "applies_to": {
            "skin_type": [
              "oily",
              "combination"
            ]
          },
          "how_to": [
            "Use on a night with no retinoid.",
            "Thin layer after cleansing; moisturise after.",
            "Skip the week if skin is irritated."
          ],
          "why": "Salicylic and glycolic acids can reduce oiliness.",
          "mistakes": [
            "Using it on retinoid nights.",
            "Increasing frequency because results are slow."
          ],
          "safety": "Stop or use less often if irritation appears.",
          "requires": [
            "patch_test_passed:skin.bha_aha",
            "not_same_day:skin.l3.retinoid_start"
          ],
          "src": [
            "S6",
            "S5"
          ]
        }
      ]
    },
    {
      "level": 4,
      "name": "Build and maintain",
      "entry": {
        "track": "lifestyle",
        "phase": 4,
        "default_logged_days": 84
      },
      "tasks": [
        {
          "id": "skin.l4.retinoid_ramp",
          "title": "Retinoid: increase to nightly as tolerated",
          "frequency": {
            "type": "every_n_days",
            "n": 1,
            "slot": "pm"
          },
          "minutes": 2,
          "items": [
            "skin.retinoid_low",
            "skin.moisturiser"
          ],
          "applies_to": {
            "skin_type": [
              "normal",
              "oily",
              "combination"
            ]
          },
          "how_to": [
            "Move from every 3rd night to every other night after 2 weeks with no irritation logged.",
            "Then nightly after 2 more clear weeks.",
            "Any irritation: drop back one step."
          ],
          "why": "Tolerance builds with gradual exposure.",
          "mistakes": [
            "Jumping straight to nightly use."
          ],
          "requires": [
            "no_irritation_logged_days:14"
          ],
          "replaces": "skin.l3.retinoid_start",
          "src": [
            "S8",
            "S9"
          ]
        },
        {
          "id": "skin.l4.monthly_review",
          "title": "Monthly results check",
          "frequency": {
            "type": "every_n_days",
            "n": 30
          },
          "minutes": 5,
          "items": [
            "skin.notebook"
          ],
          "applies_to": {
            "skin_type": [
              "dry",
              "oily",
              "combination",
              "sensitive",
              "normal"
            ]
          },
          "how_to": [
            "Take a photo in the same light (photo log, local only).",
            "Compare with 30 days ago.",
            "Keep products with no irritation for at least 6 weeks before judging them."
          ],
          "why": "Most products take at least 6 weeks, sometimes 3 months, to show results.",
          "mistakes": [
            "Switching products every few weeks."
          ],
          "src": [
            "S9",
            "S5"
          ]
        },
        {
          "id": "skin.l4.second_active",
          "title": "Optional second active",
          "frequency": {
            "type": "once"
          },
          "minutes": 1,
          "items": [
            "skin.notebook"
          ],
          "applies_to": {
            "skin_type": [
              "normal",
              "oily",
              "combination"
            ]
          },
          "how_to": [
            "Only after the first active has been stable for 30+ days.",
            "Patch test the new product.",
            "Use it on different days or times from the first active."
          ],
          "why": "One change at a time makes it clear which product causes a reaction.",
          "mistakes": [
            "Layering two new actives the same night."
          ],
          "requires": [
            "active_stable_days:30"
          ],
          "src": [
            "S9",
            "S5"
          ]
        }
      ]
    }
  ]
}
```

## Branch table (product choice by skin type)

```json
{
  "block": "table",
  "id": "skincare.branches",
  "rows": [
    {
      "skin_type": "dry",
      "cleanser": "hydrating, fragrance-free",
      "moisturiser": "cream or ointment",
      "actives_default": [
        "skin.vitc_serum",
        "skin.ceramide_moist"
      ],
      "avoid": [
        "alcohol",
        "AHA",
        "fragrance",
        "exfoliating peeling skin"
      ]
    },
    {
      "skin_type": "oily",
      "cleanser": "gentle foaming, oil-free, non-comedogenic",
      "moisturiser": "gel or oil-free lotion (can include SPF)",
      "actives_default": [
        "skin.retinoid_low",
        "skin.bha_aha",
        "skin.vitc_serum"
      ],
      "avoid": [
        "oil- or alcohol-based cleansers",
        "harsh washes"
      ]
    },
    {
      "skin_type": "combination",
      "cleanser": "gentle, non-comedogenic",
      "moisturiser": "lotion on dry areas only, skip T-zone",
      "actives_default": [
        "skin.retinoid_low",
        "skin.bha_aha"
      ],
      "avoid": [
        "moisturising the nose/T-zone heavily"
      ]
    },
    {
      "skin_type": "sensitive",
      "cleanser": "creamy, soap-free, fragrance-free",
      "moisturiser": "fragrance-free",
      "actives_default": [
        "skin.ceramide_moist"
      ],
      "avoid": [
        "fragrance (including 'unscented')",
        "retinoids without a dermatologist",
        "physical scrubs"
      ]
    },
    {
      "skin_type": "normal",
      "cleanser": "non-comedogenic",
      "moisturiser": "lotion",
      "actives_default": [
        "skin.retinoid_low",
        "skin.vitc_serum"
      ],
      "avoid": [
        "adding several products at once"
      ]
    }
  ]
}
```

Caution: retinoids are not for use during pregnancy; people with a lot of redness, allergies or dry skin should ask a dermatologist before using one (AAD). Any persistent rash, eczema or rosacea: see a dermatologist.

## Sources

- [S1] AAD: How to select a sunscreen: https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-select-sunscreen
- [S2] AAD: How to pick the right moisturizer for your skin: https://www.aad.org/public/everyday-care/skin-care-basics/dry/pick-moisturizer
- [S3] AAD: Face washing 101: https://www.aad.org/public/everyday-care/skin-care-basics/care/face-washing-101
- [S4] AAD: A dermatologist's top tips for a healthy beard (cleanser by skin type): https://www.aad.org/public/everyday-care/skin-care-secrets/face/healthy-beard
- [S5] AAD: Dermatologist-recommended skin care for your 20s: https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-in-your-20s
- [S6] AAD: How to control oily skin: https://www.aad.org/public/everyday-care/skin-care-basics/dry/oily-skin
- [S7] AAD: How to test skin care products: https://www.aad.org/public/everyday-care/skin-care-secrets/prevent-skin-problems/test-skin-care-products
- [S8] AAD: Retinoid or retinol?: https://www.aad.org/public/everyday-care/skin-care-secrets/anti-aging/retinoid-retinol
- [S9] AAD: How to maximize results from anti-aging skin care products: https://www.aad.org/public/everyday-care/skin-care-secrets/anti-aging/maximize-anti-aging-products

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "AAD: How to select a sunscreen",
      "url": "https://www.aad.org/public/everyday-care/sun-protection/shade-clothing-sunscreen/how-to-select-sunscreen"
    },
    {
      "id": "S2",
      "title": "AAD: How to pick the right moisturizer for your skin",
      "url": "https://www.aad.org/public/everyday-care/skin-care-basics/dry/pick-moisturizer"
    },
    {
      "id": "S3",
      "title": "AAD: Face washing 101",
      "url": "https://www.aad.org/public/everyday-care/skin-care-basics/care/face-washing-101"
    },
    {
      "id": "S4",
      "title": "AAD: A dermatologist's top tips for a healthy beard (cleanser by skin type)",
      "url": "https://www.aad.org/public/everyday-care/skin-care-secrets/face/healthy-beard"
    },
    {
      "id": "S5",
      "title": "AAD: Dermatologist-recommended skin care for your 20s",
      "url": "https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-in-your-20s"
    },
    {
      "id": "S6",
      "title": "AAD: How to control oily skin",
      "url": "https://www.aad.org/public/everyday-care/skin-care-basics/dry/oily-skin"
    },
    {
      "id": "S7",
      "title": "AAD: How to test skin care products",
      "url": "https://www.aad.org/public/everyday-care/skin-care-secrets/prevent-skin-problems/test-skin-care-products"
    },
    {
      "id": "S8",
      "title": "AAD: Retinoid or retinol?",
      "url": "https://www.aad.org/public/everyday-care/skin-care-secrets/anti-aging/retinoid-retinol"
    },
    {
      "id": "S9",
      "title": "AAD: How to maximize results from anti-aging skin care products",
      "url": "https://www.aad.org/public/everyday-care/skin-care-secrets/anti-aging/maximize-anti-aging-products"
    }
  ]
}
```
