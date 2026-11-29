# Style and fashion

Lifestyle track. Branch key `style_direction` (androgynous, classic_femboy, soft_femboy, twink; mixes allowed). Directions, palettes and formulas are style convention, not sourced. Budget-aware: the next-buy rules use the user's monthly budget and their own price tiers, never fixed prices. No external sources needed; this is presentation guidance, not factual claims.

```json
{
  "block": "programme",
  "id": "style",
  "track": "lifestyle",
  "title": "Style",
  "branch_key": "style_direction",
  "branches": [
    "androgynous",
    "classic_femboy",
    "soft_femboy",
    "twink"
  ],
  "inventory_categories": [
    "tops_basic",
    "tops_statement",
    "bottoms_trousers",
    "bottoms_shorts_skirts",
    "knitwear",
    "outerwear",
    "shoes",
    "socks_hosiery",
    "accessories"
  ]
}
```

## Items

```json
{
  "block": "items",
  "items": [
    {
      "id": "style.inventory",
      "name": "Wardrobe inventory (in-app)",
      "category": "style",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false,
      "notes": "Virtual; each garment logged with category, colour, fit_ok, direction tags."
    },
    {
      "id": "style.tape",
      "name": "Soft tape measure",
      "category": "style",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "style.lint_roller",
      "name": "Lint roller / fabric shaver",
      "category": "style",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": true
    },
    {
      "id": "style.steamer",
      "name": "Steamer or iron",
      "category": "style",
      "track": "lifestyle",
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
  "programme": "style",
  "levels": [
    {
      "level": 1,
      "name": "Audit",
      "entry": {
        "track": "lifestyle",
        "phase": 1,
        "default_logged_days": 0
      },
      "tasks": [
        {
          "id": "style.l1.measure",
          "title": "Take body measurements",
          "frequency": {
            "type": "once"
          },
          "minutes": 10,
          "items": [
            "style.tape"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Measure chest, waist, hips, inseam, shoulder width.",
            "Save; use them with each shop's size chart."
          ],
          "why": "Size charts vary by brand; measurements cut returns.",
          "mistakes": [
            "Buying by usual size label only."
          ]
        },
        {
          "id": "style.l1.inventory",
          "title": "Wardrobe inventory",
          "frequency": {
            "type": "once"
          },
          "minutes": 60,
          "items": [
            "style.inventory"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Log every garment: category, colour, fit (good / alter / doesn't fit), direction tag.",
            "Mark items not worn in 12 months."
          ],
          "why": "The next-buy rules need an accurate inventory.",
          "mistakes": [
            "Logging only favourite pieces."
          ]
        },
        {
          "id": "style.l1.edit",
          "title": "Edit pass",
          "frequency": {
            "type": "once"
          },
          "minutes": 45,
          "items": [
            "style.inventory"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Move 'doesn't fit' and unworn-12-months items to a donate/sell box.",
            "Keep 'alter' items in one pile; book alterations only for pieces worth it."
          ],
          "why": "A smaller wardrobe of fitting clothes is easier to combine.",
          "mistakes": [
            "Keeping items 'for when it fits'."
          ]
        }
      ]
    },
    {
      "level": 2,
      "name": "Palette and core gaps",
      "entry": {
        "track": "lifestyle",
        "phase": 2,
        "default_logged_days": 14
      },
      "tasks": [
        {
          "id": "style.l2.palette",
          "title": "Choose a palette",
          "frequency": {
            "type": "once"
          },
          "minutes": 15,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Pick one palette from style.palettes.",
            "Tag inventory items in/out of palette."
          ],
          "why": "A limited palette makes most pieces combinable.",
          "mistakes": [
            "Choosing more than 2 accent colours."
          ]
        },
        {
          "id": "style.l2.next_buy",
          "title": "Next-buy check",
          "frequency": {
            "type": "every_n_days",
            "n": 30
          },
          "minutes": 5,
          "items": [
            "style.inventory"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "App runs style.next_buy_rules against the inventory and budget.",
            "Shows the top 1–3 suggested buys with price tier."
          ],
          "why": "Buying to fill gaps beats impulse buys.",
          "mistakes": [
            "Buying non-core items before core gaps are filled."
          ]
        },
        {
          "id": "style.l2.care",
          "title": "Garment care",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "any"
          },
          "minutes": 15,
          "items": [],
          "items_any": [
            "style.steamer",
            "style.lint_roller"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Wash per labels; air-dry knits flat.",
            "Steam or iron next week's outfits."
          ],
          "why": "Well-kept clothes read as deliberate.",
          "mistakes": [
            "Tumble-drying knits."
          ]
        }
      ]
    },
    {
      "level": 3,
      "name": "Daily formulas",
      "entry": {
        "track": "lifestyle",
        "phase": 3,
        "default_logged_days": 42
      },
      "tasks": [
        {
          "id": "style.l3.outfit",
          "title": "Daily outfit from a formula",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "am"
          },
          "minutes": 5,
          "items": [
            "style.inventory"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "App proposes an outfit from style.outfit_formulas using available, in-palette items.",
            "Wear it or swap one piece; log."
          ],
          "why": "Formulas reduce decision time and keep proportions consistent.",
          "mistakes": [
            "Ignoring weather/occasion tags."
          ]
        },
        {
          "id": "style.l3.fit_check",
          "title": "Fit check photo",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "any"
          },
          "minutes": 3,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Full-length photo of one outfit (local only).",
            "Note one fit issue (length, shoulder, rise)."
          ],
          "why": "Photos show fit problems the mirror hides.",
          "mistakes": [
            "Changing several variables at once."
          ]
        }
      ]
    },
    {
      "level": 4,
      "name": "Refinement",
      "entry": {
        "track": "lifestyle",
        "phase": 4,
        "default_logged_days": 84
      },
      "tasks": [
        {
          "id": "style.l4.accessories",
          "title": "Accessory layer",
          "frequency": {
            "type": "times_per_week",
            "times": 3,
            "slot": "any"
          },
          "minutes": 3,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Add one accessory to the formula: jewellery, belt, bag, hair clip or socks.",
            "Keep within palette."
          ],
          "why": "Accessories change an outfit cheaply.",
          "mistakes": [
            "Adding several statement pieces at once."
          ]
        },
        {
          "id": "style.l4.season_review",
          "title": "Seasonal review",
          "frequency": {
            "type": "every_n_days",
            "n": 90
          },
          "minutes": 30,
          "items": [
            "style.inventory"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Re-run the edit pass on the season's clothes.",
            "Update next-buy list for the coming season."
          ],
          "why": "Keeps the wardrobe matched to current fit and weather.",
          "mistakes": [
            "Buying a whole new season at once."
          ]
        }
      ]
    }
  ]
}
```

## Silhouettes and key pieces

```json
{
  "block": "table",
  "id": "style.silhouettes",
  "columns": [
    "direction",
    "silhouette",
    "fits",
    "key_pieces"
  ],
  "rows": [
    [
      "androgynous",
      "mixed masc and fem pieces; tailored lines combined with soft pieces; one oversized element balanced by one slim element",
      "boxy tees, straight-leg or wide trousers, longline coats, slightly dropped shoulders",
      "white/black tees, straight trousers, oversized shirt, longline coat, chunky loafers or minimal trainers, simple silver jewellery"
    ],
    [
      "classic_femboy",
      "soft, waist-defined, leg-forward",
      "cropped or fitted tops, high-waisted short skirts/shorts, thigh-high socks, fitted or oversized knits",
      "fitted crop tee, pleated mini skirt, high-waist shorts, soft cardigan, thigh-high or knee socks, platform trainers or Mary-Janes, hair clips"
    ],
    [
      "soft_femboy",
      "soft, relaxed, cosy; loose knits over fitted basics; muted colours",
      "oversized soft knits, cardigans, relaxed shorts or knit skirts, lounge trousers, knee socks",
      "soft knit jumper, wrap or long cardigan, knit skirt or relaxed shorts, wide-leg lounge trousers, knee socks or leg warmers, ballet flats or soft trainers"
    ],
    [
      "twink",
      "slim, youthful, close-fitting, short hems",
      "slim or fitted tees, short shorts, slim jeans, cropped jackets",
      "fitted tees and tanks, 5-inch shorts, slim light-wash jeans, cropped denim or bomber jacket, white trainers, crew socks"
    ]
  ]
}
```

## Palettes

```json
{
  "block": "table",
  "id": "style.palettes",
  "columns": [
    "id",
    "name",
    "base",
    "accents",
    "suits"
  ],
  "rows": [
    [
      "soft_pastel",
      "Soft pastel",
      "white, cream, light grey",
      "baby pink, lilac, powder blue",
      "classic_femboy, twink"
    ],
    [
      "neutral_mono",
      "Neutral monochrome",
      "black, white, charcoal",
      "silver, one deep colour (burgundy or forest)",
      "androgynous"
    ],
    [
      "warm_neutral",
      "Warm neutral",
      "cream, camel, taupe",
      "dusty rose, sage",
      "androgynous, soft_femboy"
    ],
    [
      "clean_bright",
      "Clean bright",
      "white, denim blue, grey",
      "one bright (cherry red or cobalt)",
      "twink"
    ],
    [
      "studio_soft",
      "Studio soft (muted pastel)",
      "cream, oatmeal, heather grey",
      "blush pink, dusty mauve, sage",
      "soft_femboy"
    ],
    [
      "bold_accent",
      "Bold accent",
      "black, white, denim",
      "one or two saturated colours (cobalt, red, emerald)",
      "androgynous"
    ]
  ]
}
```

## Outfit formulas

```json
{
  "block": "table",
  "id": "style.outfit_formulas",
  "columns": [
    "id",
    "direction",
    "formula",
    "weather"
  ],
  "rows": [
    [
      "f1",
      "androgynous",
      "oversized shirt + slim trousers + loafers",
      "mild"
    ],
    [
      "f2",
      "androgynous",
      "boxy tee + wide trousers + minimal trainers",
      "warm"
    ],
    [
      "f3",
      "androgynous",
      "fine knit + straight trousers + longline coat",
      "cold"
    ],
    [
      "f4",
      "classic_femboy",
      "fitted crop top + pleated skirt + thigh-high socks + platforms",
      "mild"
    ],
    [
      "f5",
      "classic_femboy",
      "oversized hoodie + shorts (hoodie longer than shorts) + knee socks",
      "cool"
    ],
    [
      "f6",
      "classic_femboy",
      "soft cardigan over fitted tee + high-waist shorts + Mary-Janes",
      "mild"
    ],
    [
      "f7",
      "twink",
      "fitted tee + short shorts + white trainers + crew socks",
      "warm"
    ],
    [
      "f8",
      "twink",
      "tank + slim jeans + cropped jacket",
      "mild"
    ],
    [
      "f9",
      "twink",
      "fitted knit + slim jeans + trainers",
      "cold"
    ],
    [
      "f11",
      "soft_femboy",
      "oversized soft knit + wide-leg lounge trousers + ballet flats",
      "cool"
    ],
    [
      "f12",
      "soft_femboy",
      "wrap cardigan over fitted tee + relaxed shorts + knee socks",
      "mild"
    ],
    [
      "f13",
      "soft_femboy",
      "knit hoodie + knit skirt or shorts + leg warmers + soft trainers",
      "cold"
    ],
    [
      "f14",
      "androgynous",
      "tailored blazer + fitted top + wide trousers + loafers",
      "mild"
    ],
    [
      "f15",
      "androgynous",
      "oversized shirt + pleated skirt or kilt + boots",
      "cool"
    ],
    [
      "f16",
      "twink",
      "track jacket + short shorts + crew socks + trainers",
      "mild"
    ],
    [
      "f10",
      "any",
      "one oversized piece + one fitted piece + one accent colour",
      "any"
    ]
  ]
}
```

## Next-buy rules

```json
{
  "block": "table",
  "id": "style.next_buy_rules",
  "note": "Evaluated in order; first 3 matches are suggested. 'count' = items with fit_ok and in-palette. Price tiers are set by the user (q.style_budget): low / mid / high per item category. Never suggest above the remaining monthly budget; if a core gap exceeds it, suggest saving toward it or a second-hand search.",
  "columns": [
    "priority",
    "condition",
    "suggest",
    "tier_default"
  ],
  "rows": [
    [
      1,
      "count(tops_basic) < 5",
      "basic tee/tank in palette base colour, direction fit",
      "low"
    ],
    [
      2,
      "count(bottoms_trousers) < 2",
      "direction core bottom (androgynous: straight trousers; classic_femboy: high-waist shorts or skirt; twink: slim jeans; soft_femboy: wide-leg lounge trousers)",
      "mid"
    ],
    [
      3,
      "count(shoes) < 2 OR no everyday shoe",
      "direction core shoe (minimal trainers / platforms / white trainers / ballet flats or soft trainers)",
      "mid"
    ],
    [
      4,
      "count(knitwear) < 2",
      "fine knit or soft cardigan in palette",
      "mid"
    ],
    [
      5,
      "count(outerwear) = 0 AND season in [autumn, winter]",
      "direction outerwear (longline coat or tailored blazer / cropped or track jacket / long knit coat for soft_femboy)",
      "high"
    ],
    [
      6,
      "count(bottoms_shorts_skirts) < 2 AND direction in [classic_femboy, soft_femboy, twink]",
      "shorts or skirt",
      "low"
    ],
    [
      7,
      "count(socks_hosiery) < 3 AND direction in [classic_femboy, soft_femboy]",
      "thigh-high socks (classic_femboy); knee socks or leg warmers (soft_femboy)",
      "low"
    ],
    [
      8,
      "count(tops_statement) < 2",
      "one statement top in accent colour",
      "mid"
    ],
    [
      9,
      "count(accessories) < 3",
      "one accessory (jewellery, belt, clips)",
      "low"
    ],
    [
      10,
      "all core counts met",
      "upgrade the most-worn item with the worst fit, or nothing",
      "any"
    ]
  ]
}
```

## Sources

None; style content is convention, not fact-based.

```json
{
  "block": "sources",
  "sources": []
}
```
