# Makeup (optional module)

Optional lifestyle programme. Hidden unless the user's goals include a makeup goal (`goal.makeup_natural` or `goal.makeup_soft_look`, defined below) or the user ticks makeup in `q.lifestyle_areas` (option to add). Tasks run only on days the user chooses a look (`with_look`). Hygiene: patch-test new face products as in skincare.md; never share eye or lip products; discard mascara 2–4 months after purchase; discard eye products used during an eye infection; don't use lip products on the eyes (FDA). Product picks: LOOKFANTASTIC and Cult Beauty UK pages fetched 2026-11-20 (one offer per shop); shade products show the price of the variant fetched.

```json
{
  "block": "programme",
  "id": "makeup",
  "track": "lifestyle",
  "title": "Makeup",
  "optional": true,
  "enabled_when": {
    "goals_any": [
      "goal.makeup_natural",
      "goal.makeup_soft_look"
    ],
    "or_questionnaire": {
      "question": "q.lifestyle_areas",
      "includes": "makeup",
      "note": "option to add to questionnaire.md"
    }
  },
  "hidden_otherwise": true
}
```

## Levels and steps

```json
{
  "block": "levels",
  "programme": "makeup",
  "levels": [
    {
      "level": 1,
      "name": "No-makeup makeup",
      "entry": {
        "track": "lifestyle",
        "phase": 1,
        "default_logged_days": 0
      },
      "tasks": [
        {
          "id": "mk.l1.prep",
          "title": "Prep",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 2,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Cleanse, moisturise and SPF as in skincare.md.",
            "Wait a minute for SPF to set."
          ],
          "why": "Makeup sits better on moisturised skin.",
          "mistakes": [
            "Skipping SPF because the tint has some."
          ],
          "product_categories": [
            "moisturiser",
            "spf"
          ]
        },
        {
          "id": "mk.l1.tint",
          "title": "Skin tint",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 3,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Pea-sized amount; dot on cheeks, forehead, chin.",
            "Blend outward with fingers or a damp sponge.",
            "Check the jaw edge in daylight."
          ],
          "why": "Evens tone without a heavy finish.",
          "mistakes": [
            "Wrong shade (test on the jaw)."
          ],
          "product_categories": [
            "skin_tint"
          ]
        },
        {
          "id": "mk.l1.conceal",
          "title": "Spot conceal",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 2,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Tap a small dot only where needed (under-eye inner corner, redness, spots).",
            "Blend edges with a fingertip."
          ],
          "why": "Coverage only where it is needed keeps the look natural.",
          "mistakes": [
            "Covering the whole under-eye in a thick layer."
          ],
          "product_categories": [
            "concealer"
          ]
        },
        {
          "id": "mk.l1.brows",
          "title": "Brow gel",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 1,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Brush brows up with the spoolie.",
            "Then brush the tails out along their natural shape."
          ],
          "why": "Groomed brows frame the face.",
          "mistakes": [
            "Too much product clumping."
          ],
          "product_categories": [
            "brow_gel"
          ]
        },
        {
          "id": "mk.l1.lip",
          "title": "Tinted lip balm",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 1,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Apply directly from the stick.",
            "Blot once on a tissue; reapply as needed."
          ],
          "why": "Adds colour with no precision needed.",
          "mistakes": [
            "Sharing lip products."
          ],
          "product_categories": [
            "tinted_lip"
          ]
        }
      ]
    },
    {
      "level": 2,
      "name": "Definition: blush, mascara, light contour, lashes",
      "entry": {
        "track": "lifestyle",
        "phase": 2,
        "default_logged_days": 14
      },
      "tasks": [
        {
          "id": "mk.l2.blush",
          "title": "Blush placement",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 2,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Smile slightly; tap cream blush on the upper cheek, blending up towards the temple.",
            "Sheer layers; build slowly.",
            "Higher placement reads lifted/soft; centre-cheek reads younger (choice)."
          ],
          "why": "Placement changes face shape perception more than colour.",
          "mistakes": [
            "Too low or too much at once."
          ],
          "product_categories": [
            "blush"
          ]
        },
        {
          "id": "mk.l2.mascara",
          "title": "Mascara (brown or black)",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 2,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Wiggle the wand at the root and pull through.",
            "One coat for natural; let dry before a second."
          ],
          "why": "Defines lashes; brown is softer.",
          "mistakes": [
            "Pumping the wand (adds air and bacteria).",
            "Adding water or saliva to dried mascara."
          ],
          "safety": "Discard 2–4 months after purchase; don't share (FDA).",
          "product_categories": [
            "mascara"
          ]
        },
        {
          "id": "mk.l2.light_contour",
          "title": "Light contour",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 3,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Shade slightly deeper and cooler than skin.",
            "Short line under the cheekbone from ear towards mid-cheek; light touch along the jaw or temples.",
            "Blend until no edge is visible."
          ],
          "why": "Adds soft definition.",
          "mistakes": [
            "Harsh lines.",
            "Using a warm bronzer as contour."
          ],
          "product_categories": [
            "contour"
          ]
        },
        {
          "id": "mk.l2.lashes",
          "title": "Half lashes (optional)",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 5,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Measure the half lash at the outer corner; trim.",
            "Thin line of glue; wait 30 s until tacky.",
            "Place at the outer lash line; press with tweezers."
          ],
          "why": "Half lashes give lift with an easier fit than full strips.",
          "mistakes": [
            "Applying glue too wet.",
            "Glue on the eye itself."
          ],
          "safety": "Patch test the adhesive; stop on irritation (FDA: eyelids are delicate).",
          "product_categories": [
            "lashes",
            "lash_glue"
          ]
        }
      ]
    },
    {
      "level": 3,
      "name": "Soft androgynous / femboy looks",
      "entry": {
        "track": "lifestyle",
        "phase": 3,
        "default_logged_days": 42
      },
      "tasks": [
        {
          "id": "mk.l3.soft_liner",
          "title": "Soft eyeliner",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 4,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Pencil line close to the upper lashes from outer to middle.",
            "Smudge with a fingertip or brush.",
            "Optional small flick following the lower lash line angle."
          ],
          "why": "A smudged line defines the eye without a sharp graphic look.",
          "mistakes": [
            "Starting with a liquid wing."
          ],
          "safety": "Don't use lip liner as eyeliner; don't apply in a moving vehicle (FDA).",
          "product_categories": [
            "eyeliner"
          ]
        },
        {
          "id": "mk.l3.soft_look",
          "title": "Soft androgynous look (combine)",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 12,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Level 1 base.",
            "Blush high on cheeks; brown smudged liner; brown mascara.",
            "Tinted lip; light contour optional."
          ],
          "why": "A full soft look from the trained steps.",
          "mistakes": [
            "Adding every product heavily at once."
          ],
          "product_categories": [
            "skin_tint",
            "concealer",
            "brow_gel",
            "blush",
            "eyeliner",
            "mascara",
            "tinted_lip"
          ]
        },
        {
          "id": "mk.l3.femboy_look",
          "title": "Soft femboy look (combine)",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 15,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Level 1 base.",
            "Blush across cheeks and a touch on the nose bridge.",
            "Small soft flick; half lashes; pink tinted lip."
          ],
          "why": "Brighter blush and lashes push the look softer/cuter.",
          "mistakes": [
            "Heavy contour fighting the soft blush."
          ],
          "product_categories": [
            "skin_tint",
            "concealer",
            "blush",
            "eyeliner",
            "mascara",
            "lashes",
            "tinted_lip"
          ]
        }
      ]
    },
    {
      "level": 4,
      "name": "Removal and hygiene",
      "entry": {
        "track": "lifestyle",
        "phase": 4,
        "default_logged_days": 84
      },
      "tasks": [
        {
          "id": "mk.l4.remove",
          "title": "Removal (every makeup day)",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 3,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Remove makeup before sleeping (micellar water or cleansing balm), then cleanse.",
            "Remove lashes gently; clean reusable lashes per pack."
          ],
          "why": "AAD: sleeping in makeup can age skin faster and cause breakouts.",
          "mistakes": [
            "Sleeping in makeup."
          ],
          "product_categories": []
        },
        {
          "id": "mk.l4.hygiene",
          "title": "Monthly kit hygiene",
          "frequency": {
            "type": "with_look"
          },
          "minutes": 10,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Wash brushes and sponges.",
            "Check open dates; discard mascara 2–4 months after purchase and anything that smells or changed texture.",
            "Discard eye products used during an eye infection."
          ],
          "why": "Old or contaminated eye products can cause infection.",
          "mistakes": [
            "Keeping mascara for a year."
          ],
          "product_categories": []
        }
      ]
    }
  ]
}
```

## Product picks (UK)

```json
{
  "block": "products",
  "products": [
    {
      "id": "mk.tint.loreal",
      "name": "L'Oréal Paris True Match Nude Plumping Tinted Serum (Various Shades) 5-6 Medium Tan",
      "brand": "L'Oréal Paris",
      "category": "skin_tint",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Sheer tinted serum; shade-matched.",
      "texture": "serum",
      "cautions": "Patch test; shade products show the price of the variant fetched.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 11.99,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/l-oreal-paris-true-match-nude-plumping-tinted-serum-various-shades/13027866/",
          "price_gbp": 11.99,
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
      "non_comedogenic": true,
      "vegan": null,
      "last_checked": "2026-11-20",
      "shades": true
    },
    {
      "id": "mk.tint.fenty",
      "name": "Fenty Beauty Eaze Drop Blurring Skin Tint 32ml (Various Shades) 4",
      "brand": "Fenty Beauty",
      "category": "skin_tint",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Blurring skin tint, wide shade range.",
      "texture": "fluid",
      "cautions": "Patch test.",
      "size_ml_or_g": 32.0,
      "size_unit": "ml",
      "price_gbp_from": 24.0,
      "price_per_ml_from": 0.75,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/fenty-beauty-eaze-drop-blurring-skin-tint-32ml-various-shades/15654121/",
          "price_gbp": 24.0,
          "size": "32ml",
          "price_per_ml": 0.75,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/fenty-beauty-eaze-drop-blurring-skin-tint-32ml-various-shades/15654121/",
          "price_gbp": 30.0,
          "size": "32ml",
          "price_per_ml": 0.938,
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
      "vegan": true,
      "last_checked": "2026-11-20",
      "shades": true
    },
    {
      "id": "mk.tint.nars",
      "name": "NARS Pure Radiant Tinted Moisturiser SPF30/PA+++ Finland",
      "brand": "NARS",
      "category": "skin_tint",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "SPF30 filters"
      ],
      "why": "Tinted moisturiser with SPF30 PA+++ (name on page).",
      "texture": "cream",
      "cautions": "Makeup SPF is not a substitute for sunscreen amounts.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 30.75,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/nars-cosmetics-pure-radiant-tinted-moisturiser-spf30-pa-various-shades/10596854/",
          "price_gbp": 30.75,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/nars-cosmetics-pure-radiant-tinted-moisturiser-spf30-pa-various-shades/10596854/",
          "price_gbp": 30.75,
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
      "spf": 30,
      "pa_rating": "PA+++",
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "shades": true,
      "pa_rating_from_name": "PA+++"
    },
    {
      "id": "mk.conc.maybelline",
      "name": "Maybelline Instant Anti Age Eraser Concealer 6.8ml (Various Shades) 01 Light",
      "brand": "Maybelline",
      "category": "concealer",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Sponge-tip concealer.",
      "texture": "liquid",
      "cautions": "Clean the sponge tip; replace if contaminated.",
      "size_ml_or_g": 6.8,
      "size_unit": "ml",
      "price_gbp_from": 7.99,
      "price_per_ml_from": 1.175,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/maybelline-instant-anti-age-eraser-concealer-6.8ml-various-shades/11143225/",
          "price_gbp": 7.99,
          "size": "6.8ml",
          "price_per_ml": 1.175,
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
      "vegan": null,
      "last_checked": "2026-11-20",
      "shades": true
    },
    {
      "id": "mk.conc.nars",
      "name": "NARS Radiant Creamy Concealer Chantilly",
      "brand": "NARS",
      "category": "concealer",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Creamy medium-coverage concealer.",
      "texture": "liquid-cream",
      "cautions": "Patch test.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 22.12,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/nars-cosmetics-radiant-creamy-concealer-various-shades/10785711/",
          "price_gbp": 22.12,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/nars-cosmetics-radiant-creamy-concealer-various-shades/10785711/",
          "price_gbp": 22.13,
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
      "pa_rating": "PA+++",
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "shades": true
    },
    {
      "id": "mk.brow.revolution",
      "name": "Makeup Revolution Brow Fixer",
      "brand": "Makeup Revolution",
      "category": "brow_gel",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Clear brow gel.",
      "texture": "gel",
      "cautions": "Close-to-eye product: don't share.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 3.75,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/makeup-revolution-brow-fixer/12657005/",
          "price_gbp": 3.75,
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
      "vegan": null,
      "last_checked": "2026-11-20"
    },
    {
      "id": "mk.brow.benefit",
      "name": "benefit 24-Hour Brow Setter Clear Brow Gel",
      "brand": "Benefit",
      "category": "brow_gel",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Clear long-hold brow gel.",
      "texture": "gel",
      "cautions": "Close-to-eye product: don't share.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 19.5,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/benefit-24-hour-brow-setter-clear-brow-gel/11277232/",
          "price_gbp": 19.5,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/benefit-24-hour-brow-setter-clear-brow-gel/11277232/",
          "price_gbp": 26.0,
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
      "last_checked": "2026-11-20"
    },
    {
      "id": "mk.lip.clinique",
      "name": "Clinique Almost Lipstick 1.9g Black Honey",
      "brand": "Clinique",
      "category": "tinted_lip",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Sheer tint that adapts to lip colour (shade Black Honey).",
      "texture": "balm-stick",
      "cautions": "Don't share lip products.",
      "size_ml_or_g": 1.9,
      "size_unit": "g",
      "price_gbp_from": 20.0,
      "price_per_ml_from": 10.526,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/clinique-almost-lipstick-1.9g-black-honey/11144838/",
          "price_gbp": 20.0,
          "size": "1.9g",
          "price_per_ml": 10.526,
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
      "vegan": null,
      "last_checked": "2026-11-20"
    },
    {
      "id": "mk.lip.nars",
      "name": "NARS Afterglow Lip Balm 3g (Various Shades) Clean Cut",
      "brand": "NARS",
      "category": "tinted_lip",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Tinted balm.",
      "texture": "balm",
      "cautions": "Don't share lip products.",
      "size_ml_or_g": 3.0,
      "size_unit": "g",
      "price_gbp_from": 19.18,
      "price_per_ml_from": 6.393,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/nars-afterglow-lip-balm-3g-various-shades/12436381/",
          "price_gbp": 22.8,
          "size": "3g",
          "price_per_ml": 7.6,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/nars-afterglow-lip-balm-3g-various-shades/12436381/",
          "price_gbp": 19.18,
          "size": "3g",
          "price_per_ml": 6.393,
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
      "vegan": null,
      "last_checked": "2026-11-20",
      "shades": true
    },
    {
      "id": "mk.blush.pixi",
      "name": "PIXI On-The Ruby",
      "brand": "Pixi",
      "category": "blush",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Cream blush stick.",
      "texture": "cream stick",
      "cautions": "Patch test.",
      "size_ml_or_g": 19.0,
      "size_unit": "g",
      "price_gbp_from": 13.5,
      "price_per_ml_from": 0.711,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/pixi-on-the-glow-blush-19g-various-shades/12447489/",
          "price_gbp": 13.5,
          "size": "19g",
          "price_per_ml": 0.711,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/pixi-on-the-glow-blush-19g-various-shades/12447489/",
          "price_gbp": 18.0,
          "size": "19g",
          "price_per_ml": 0.947,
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
      "shades": true
    },
    {
      "id": "mk.blush.fenty",
      "name": "Fenty Beauty Cheeks Out Freestyle Cream Blush 3g (Various Shades) Cool Berry",
      "brand": "Fenty Beauty",
      "category": "blush",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Small cream blush.",
      "texture": "cream",
      "cautions": "Patch test.",
      "size_ml_or_g": 3.0,
      "size_unit": "g",
      "price_gbp_from": 11.0,
      "price_per_ml_from": 3.667,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/fenty-beauty-cheeks-out-freestyle-cream-blush-3g-various-shades/15654118/",
          "price_gbp": 11.0,
          "size": "3g",
          "price_per_ml": 3.667,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/fenty-beauty-cheeks-out-freestyle-cream-blush-3g-various-shades/15654118/",
          "price_gbp": 11.0,
          "size": "3g",
          "price_per_ml": 3.667,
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
      "vegan": true,
      "last_checked": "2026-11-20",
      "shades": true
    },
    {
      "id": "mk.liner.rimmel",
      "name": "Rimmel London Soft Kohl Eyeliner 1.2g (Various Shades) Jet Black",
      "brand": "Rimmel London",
      "category": "eyeliner",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Soft pencil for smudged liner.",
      "texture": "pencil",
      "cautions": "Eye product: don't share; wash hands first; stop if irritation; discard after an eye infection. 'Kohl' here is a product name; FDA warns against traditional kohl/kajal/surma (lead-based) imports, not standard UK pencils.",
      "size_ml_or_g": 1.2,
      "size_unit": "g",
      "price_gbp_from": 2.99,
      "price_per_ml_from": 2.492,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/rimmel-london-soft-kohl-eyeliner-1.2g-various-shades/13941646/",
          "price_gbp": 2.99,
          "size": "1.2g",
          "price_per_ml": 2.492,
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
      "vegan": null,
      "last_checked": "2026-11-20",
      "shades": true
    },
    {
      "id": "mk.liner.mac",
      "name": "MAC Eye Kohl Pencil Eyeliner 1.45g (Various Shades) Coffee",
      "brand": "MAC",
      "category": "eyeliner",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Soft pencil; a brown shade gives a softer line than black.",
      "texture": "pencil",
      "cautions": "Eye product: don't share; wash hands first; stop if irritation; discard after an eye infection.",
      "size_ml_or_g": 1.45,
      "size_unit": "g",
      "price_gbp_from": 15.75,
      "price_per_ml_from": 10.862,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/mac-eye-kohl-pencil-eyeliner-1.45g-various-shades/11471413/",
          "price_gbp": 16.8,
          "size": "1.45g",
          "price_per_ml": 11.586,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/mac-eye-kohl-pencil-eyeliner-1.45g-various-shades/11471413/",
          "price_gbp": 15.75,
          "size": "1.45g",
          "price_per_ml": 10.862,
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
      "vegan": null,
      "last_checked": "2026-11-20",
      "shades": true
    },
    {
      "id": "mk.contour.rimmel",
      "name": "Rimmel Multi Golden Glow",
      "brand": "Rimmel London",
      "category": "contour",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Cream bronze/highlight stick.",
      "texture": "cream stick",
      "cautions": "Bronzer shades are warmer than contour shades; pick the coolest available.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 8.99,
      "price_per_ml_from": 0.3,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/rimmel-multi-tasker-bronzer-highlighter-stick-30ml-various-shades/15838297/",
          "price_gbp": 8.99,
          "size": "30ml",
          "price_per_ml": 0.3,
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
      "shades": true
    },
    {
      "id": "mk.contour.clinique",
      "name": "Clinique Chubby Stick™ Sculpting Contour 6g (Various Shades) Curvy Contour",
      "brand": "Clinique",
      "category": "contour",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Cream contour stick.",
      "texture": "cream stick",
      "cautions": "Patch test.",
      "size_ml_or_g": 6.0,
      "size_unit": "g",
      "price_gbp_from": 27.0,
      "price_per_ml_from": 4.5,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/clinique-chubby-stick-sculpting-contour-6g-various-shades/17625151/",
          "price_gbp": 27.0,
          "size": "6g",
          "price_per_ml": 4.5,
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
      "shades": true
    },
    {
      "id": "mk.contour.fenty",
      "name": "Fenty Beauty Match Stix Contour Skinstick 7.1g (Various Shades) Amber",
      "brand": "Fenty Beauty",
      "category": "contour",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Contour stick, multiple depths.",
      "texture": "cream stick",
      "cautions": "Patch test.",
      "size_ml_or_g": 7.1,
      "size_unit": "g",
      "price_gbp_from": 20.8,
      "price_per_ml_from": 2.93,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/fenty-beauty-match-stix-contour-skinstick-7.1g-various-shades/15654350/",
          "price_gbp": 20.8,
          "size": "7.1g",
          "price_per_ml": 2.93,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/fenty-beauty-match-stix-contour-skinstick-7.1g-various-shades/15654350/",
          "price_gbp": 26.0,
          "size": "7.1g",
          "price_per_ml": 3.662,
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
      "vegan": true,
      "last_checked": "2026-11-20",
      "shades": true
    },
    {
      "id": "mk.mascara.maybelline_brown",
      "name": "Maybelline Brown Mascara, Lash Sensational Sky High Volumizing & Thickening, Eyelash Lengthening, Brown",
      "brand": "Maybelline",
      "category": "mascara",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Brown mascara: softer than black.",
      "texture": "liquid",
      "cautions": "Eye product: don't share; wash hands first; stop if irritation; discard after an eye infection. Discard 2–4 months after purchase (FDA, citing manufacturers).",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 10.39,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/maybelline-brown-mascara-lash-sensational-sky-high-volumizing-thickening-eyelash-lengthening-brown/17770043/",
          "price_gbp": 10.39,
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
      "vegan": null,
      "last_checked": "2026-11-20"
    },
    {
      "id": "mk.mascara.loreal",
      "name": "L'Oréal Paris Telescopic Mascara - Black (8ml)",
      "brand": "L'Oréal Paris",
      "category": "mascara",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Lengthening black mascara.",
      "texture": "liquid",
      "cautions": "Eye product: don't share; wash hands first; stop if irritation; discard after an eye infection. Discard 2–4 months after purchase (FDA, citing manufacturers).",
      "size_ml_or_g": 8.0,
      "size_unit": "ml",
      "price_gbp_from": 9.59,
      "price_per_ml_from": 1.199,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/l-oreal-paris-telescopic-mascara-black-8ml/10823305/",
          "price_gbp": 9.59,
          "size": "8ml",
          "price_per_ml": 1.199,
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
      "vegan": null,
      "last_checked": "2026-11-20"
    },
    {
      "id": "mk.lash.eylure_half",
      "name": "Eylure Half lash No. 5",
      "brand": "Eylure",
      "category": "lashes",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Half lash for the outer corner only; easiest to apply.",
      "texture": "strip",
      "cautions": "Eye product: don't share; wash hands first; stop if irritation; discard after an eye infection. Check adhesive ingredients.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 4.8,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/eylure-half-lash-no.-5/15863430/",
          "price_gbp": 4.8,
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
      "vegan": null,
      "last_checked": "2026-11-20"
    },
    {
      "id": "mk.lash.eylure_117",
      "name": "Eylure False Lashes - Fluttery Light No. 117 Multipack",
      "brand": "Eylure",
      "category": "lashes",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Light full-strip lashes, multipack.",
      "texture": "strip",
      "cautions": "Eye product: don't share; wash hands first; stop if irritation; discard after an eye infection.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 12.0,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/eylure-false-lashes-fluttery-light-no.-117-multipack/11995815/",
          "price_gbp": 12.0,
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
      "last_checked": "2026-11-20"
    },
    {
      "id": "mk.lash.glue",
      "name": "Eylure 18 Hour False Latex Free Lash Glue - Clear",
      "brand": "Eylure",
      "category": "lash_glue",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "latex-free (per name)"
      ],
      "why": "Latex-free clear lash adhesive.",
      "texture": "gel",
      "cautions": "Eye product: don't share; wash hands first; stop if irritation; discard after an eye infection. Patch test the adhesive.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 4.4,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/eylure-18-hour-false-latex-free-lash-glue-clear/12444162/",
          "price_gbp": 4.4,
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
      "last_checked": "2026-11-20"
    }
  ]
}
```

## Tutorials

```json
{
  "block": "table",
  "id": "makeup.tutorials",
  "rows": [
    {
      "level": 1,
      "title": "Men's Natural “No Makeup” Makeup Look | Easy Beginners Tutorial",
      "creator": "Carl Cunard",
      "length": "16:21",
      "covers": "no-makeup makeup, beginner",
      "url": "https://www.youtube.com/watch?v=LF-X7VvfkaY",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true,
      "tags": [
        "masc-presenting creator"
      ]
    },
    {
      "level": 1,
      "title": "TUTORIAL: No-Makeup Makeup for Men with Lighter Complexions | MAKE-IT-UP",
      "creator": "MAKE-IT-UP",
      "length": "6:22",
      "covers": "no-makeup makeup, lighter complexions",
      "url": "https://www.youtube.com/watch?v=_cqL-QMt9n4",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true,
      "tags": [
        "masc-presenting audience"
      ]
    },
    {
      "level": 1,
      "title": "The Art of Quick, Effortless Men's Makeup",
      "creator": "Matis Swann",
      "length": "14:08",
      "covers": "quick everyday makeup",
      "url": "https://www.youtube.com/watch?v=PM4turjRJAg",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true,
      "tags": [
        "masc-presenting audience"
      ]
    },
    {
      "level": 2,
      "title": "Dude, blush placement changes your whole face",
      "creator": "Alexandra Anele",
      "length": "6:43",
      "covers": "blush placement",
      "url": "https://www.youtube.com/watch?v=BdcRNqQkNbg",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true
    },
    {
      "level": 2,
      "title": "How to Contour Your Face in 5 Easy Steps | Makeup Tutorial | InStyle",
      "creator": "InStyle",
      "length": "3:40",
      "covers": "contour in 5 steps",
      "url": "https://www.youtube.com/watch?v=Mv7F6Q6WLco",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true
    },
    {
      "level": 2,
      "title": "How To Apply False Eyelashes For Beginners",
      "creator": "Robert Welsh",
      "length": "4:05",
      "covers": "applying false lashes, beginner",
      "url": "https://www.youtube.com/watch?v=DLe565_pK0s",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true
    },
    {
      "level": 3,
      "title": "androgynous makeup for beginners (non-dysphoric) ❄️✨",
      "creator": "iris olympia",
      "length": "8:37",
      "covers": "androgynous makeup for beginners",
      "url": "https://www.youtube.com/watch?v=ybEWLapcFe0",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true,
      "tags": [
        "nonbinary creator"
      ]
    },
    {
      "level": 3,
      "title": "girlish vs. boyish makeup for beginners (from an enby)",
      "creator": "iris olympia",
      "length": "6:42",
      "covers": "girlish vs boyish makeup for beginners",
      "url": "https://www.youtube.com/watch?v=Ub0cE5vYF6g",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true,
      "tags": [
        "nonbinary creator"
      ]
    },
    {
      "level": 3,
      "title": "BEGINNER'S Guide: Transgender Feminizing Makeup 101- First Time Wearing Makeup Class for Trans Women",
      "creator": "Victoria Rose",
      "length": "26:50",
      "covers": "feminising makeup, beginner",
      "url": "https://www.youtube.com/watch?v=VXMYj1ziuSM",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true,
      "tags": [
        "trans creator, masc-to-fem"
      ]
    },
    {
      "level": 3,
      "title": "FEMINIZING makeup tips- Transgender tutorial",
      "creator": "Alexis & Liam Blake",
      "length": "14:27",
      "covers": "feminising makeup tips",
      "url": "https://www.youtube.com/watch?v=TNGewIaGpR0",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true,
      "tags": [
        "trans creators, masc-to-fem"
      ]
    },
    {
      "level": 3,
      "title": "My Femboy makeup tutorial 🖤 ",
      "creator": "pxppycorpse",
      "length": "8:06",
      "covers": "femboy makeup",
      "url": "https://www.youtube.com/watch?v=xdzUf0ODZoA",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true,
      "tags": [
        "femboy creator"
      ]
    },
    {
      "level": 3,
      "title": "The ONLY BEGINNER Eyeliner Tutorial YOU NEED ‼️",
      "creator": "Monica Ravi-Conway",
      "length": "1:28",
      "covers": "beginner eyeliner",
      "url": "https://www.youtube.com/watch?v=M_tH3NZLcOc",
      "platform": "YouTube",
      "last_checked": "2026-11-20",
      "url_verified": true
    }
  ],
  "note": "Creator descriptions in tags are taken from the video titles/search context only; check the video before relying on them."
}
```

## Goal presets that enable this module

```json
{
  "block": "table",
  "id": "makeup.goal_presets",
  "rows": [
    {
      "id": "goal.makeup_natural",
      "title": "Natural no-makeup look",
      "pulls_tasks": [
        "mk.l1.prep",
        "mk.l1.tint",
        "mk.l1.conceal",
        "mk.l1.brows",
        "mk.l1.lip",
        "mk.l4.remove"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Shade-matched tint and concealer chosen",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "Level 1 look in under 10 min, 5 times",
          "kind": "log"
        }
      ]
    },
    {
      "id": "goal.makeup_soft_look",
      "title": "Soft androgynous / femboy look",
      "pulls_tasks": [
        "mk.l2.blush",
        "mk.l2.mascara",
        "mk.l3.soft_liner",
        "mk.l3.soft_look",
        "mk.l3.femboy_look",
        "mk.l4.hygiene"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Level 2 steps each done 3 times",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "Full look in under 15 min",
          "kind": "log"
        }
      ]
    }
  ]
}
```

## Sources

- [S1] FDA: Eye Cosmetic Safety: https://www.fda.gov/cosmetics/cosmetic-products/eye-cosmetic-safety
- [S2] AAD: Dermatologist-recommended skin care for your 20s (remove makeup before bed): https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-in-your-20s
- [S3] AAD: How to test skin care products: https://www.aad.org/public/everyday-care/skin-care-secrets/prevent-skin-problems/test-skin-care-products
- [S4] LOOKFANTASTIC UK product pages, fetched 2026-11-20: https://www.lookfantastic.com/
- [S5] YouTube search results, fetched 2026-11-20: https://www.youtube.com/

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "FDA: Eye Cosmetic Safety",
      "url": "https://www.fda.gov/cosmetics/cosmetic-products/eye-cosmetic-safety"
    },
    {
      "id": "S2",
      "title": "AAD: Dermatologist-recommended skin care for your 20s (remove makeup before bed)",
      "url": "https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-in-your-20s"
    },
    {
      "id": "S3",
      "title": "AAD: How to test skin care products",
      "url": "https://www.aad.org/public/everyday-care/skin-care-secrets/prevent-skin-problems/test-skin-care-products"
    },
    {
      "id": "S4",
      "title": "LOOKFANTASTIC UK product pages, fetched 2026-11-20",
      "url": "https://www.lookfantastic.com/"
    },
    {
      "id": "S5",
      "title": "YouTube search results, fetched 2026-11-20",
      "url": "https://www.youtube.com/"
    }
  ]
}
```
