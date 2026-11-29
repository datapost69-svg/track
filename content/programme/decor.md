# Room decor

Lifestyle track. Four style guides, project steps, relative cost tiers and materials. Branch key `decor_style`. Renters: check tenancy rules before painting or fixing to walls; damage-free strips are the default.

```json
{
  "block": "programme",
  "id": "decor",
  "track": "lifestyle",
  "title": "Decor",
  "branch_key": "decor_style",
  "branches": [
    "soft_pastel",
    "scandi_minimal",
    "cosy_cottage",
    "japandi"
  ]
}
```

## Items

```json
{
  "block": "items",
  "items": [
    {
      "id": "decor.boxes",
      "name": "Storage boxes / baskets",
      "category": "decor",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "decor.cleaning_kit",
      "name": "Cleaning kit",
      "category": "decor",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "decor.warm_bulbs",
      "name": "Warm-white bulbs (2700K)",
      "category": "decor",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": false
    },
    {
      "id": "decor.lamp",
      "name": "Table or floor lamp",
      "category": "decor",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": false
    },
    {
      "id": "decor.textiles",
      "name": "Throw, cushions, bedding in palette",
      "category": "decor",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": false
    },
    {
      "id": "decor.rug",
      "name": "Rug",
      "category": "decor",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true
    },
    {
      "id": "decor.paint_kit",
      "name": "Paint, roller, tape, drop cloth",
      "category": "decor",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true,
      "notes": "Check tenancy rules first."
    },
    {
      "id": "decor.command_strips",
      "name": "Damage-free hooks/strips",
      "category": "decor",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": false
    },
    {
      "id": "decor.plants",
      "name": "Plants (real or faux)",
      "category": "decor",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true
    },
    {
      "id": "decor.frames",
      "name": "Frames / prints",
      "category": "decor",
      "track": "lifestyle",
      "min_phase": 4,
      "optional": true
    },
    {
      "id": "decor.shelf",
      "name": "Shelf or display unit",
      "category": "decor",
      "track": "lifestyle",
      "min_phase": 4,
      "optional": true
    }
  ]
}
```

## Levels and tasks

```json
{
  "block": "levels",
  "programme": "decor",
  "levels": [
    {
      "level": 1,
      "name": "Clear and choose",
      "entry": {
        "track": "lifestyle",
        "phase": 1,
        "default_logged_days": 0
      },
      "tasks": [
        {
          "id": "decor.l1.declutter",
          "title": "Declutter one zone",
          "frequency": {
            "type": "times_per_week",
            "times": 2,
            "slot": "any"
          },
          "minutes": 20,
          "items": [
            "decor.boxes"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Pick one zone (desk, wardrobe top, floor, bedside).",
            "Keep / move / donate / bin; box what stays."
          ],
          "why": "A clear base makes any style readable.",
          "mistakes": [
            "Doing the whole room in one go and stalling."
          ]
        },
        {
          "id": "decor.l1.reset",
          "title": "Daily 10-minute reset",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "pm"
          },
          "minutes": 10,
          "items": [
            "decor.cleaning_kit"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Clear surfaces, make the bed, put clothes away.",
            "Wipe one surface."
          ],
          "why": "Keeps the room at baseline with little effort.",
          "mistakes": [
            "Skipping until a big clean is needed."
          ]
        },
        {
          "id": "decor.l1.choose",
          "title": "Choose a style guide",
          "frequency": {
            "type": "once"
          },
          "minutes": 15,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Pick one style from decor.styles.",
            "Photograph the room as 'before' (local)."
          ],
          "why": "One direction prevents mismatched buys.",
          "mistakes": [
            "Mixing several styles at the start."
          ]
        }
      ]
    },
    {
      "level": 2,
      "name": "Light and textiles",
      "entry": {
        "track": "lifestyle",
        "phase": 2,
        "default_logged_days": 14
      },
      "tasks": [
        {
          "id": "decor.l2.lighting",
          "title": "Lighting swap",
          "frequency": {
            "type": "once"
          },
          "minutes": 30,
          "items": [
            "decor.warm_bulbs",
            "decor.lamp"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Swap harsh bulbs to warm white.",
            "Add one lamp so the ceiling light can stay off in the evening."
          ],
          "why": "Lighting changes the feel of a room more than any other cheap change.",
          "mistakes": [
            "Cool-white bulbs in a soft-style room."
          ]
        },
        {
          "id": "decor.l2.textiles",
          "title": "Textile layer",
          "frequency": {
            "type": "once"
          },
          "minutes": 30,
          "items": [
            "decor.textiles"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Bedding, throw and 2–3 cushions in the style palette.",
            "Remove off-palette textiles."
          ],
          "why": "Textiles carry the palette at low cost.",
          "mistakes": [
            "Too many cushions."
          ]
        }
      ]
    },
    {
      "level": 3,
      "name": "Projects",
      "entry": {
        "track": "lifestyle",
        "phase": 3,
        "default_logged_days": 42
      },
      "tasks": [
        {
          "id": "decor.l3.project",
          "title": "Style project (multi-step)",
          "frequency": {
            "type": "project",
            "table": "decor.projects"
          },
          "minutes": 60,
          "items": [],
          "items_any": [
            "decor.paint_kit",
            "decor.rug",
            "decor.command_strips",
            "decor.plants"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Pick the next project for your style from decor.projects.",
            "Do one step per session; log progress."
          ],
          "why": "Bigger changes broken into steps get finished.",
          "mistakes": [
            "Buying everything before step 1."
          ]
        },
        {
          "id": "decor.l3.budget",
          "title": "Monthly decor budget check",
          "frequency": {
            "type": "every_n_days",
            "n": 30
          },
          "minutes": 5,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Log spend vs the user-set monthly decor budget.",
            "Next project waits if over."
          ],
          "why": "Keeps projects within budget.",
          "mistakes": [
            "Impulse décor buys."
          ]
        }
      ]
    },
    {
      "level": 4,
      "name": "Display and maintain",
      "entry": {
        "track": "lifestyle",
        "phase": 4,
        "default_logged_days": 84
      },
      "tasks": [
        {
          "id": "decor.l4.display",
          "title": "Display and personal layer",
          "frequency": {
            "type": "once"
          },
          "minutes": 45,
          "items": [
            "decor.frames"
          ],
          "items_any": [
            "decor.frames",
            "decor.shelf"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Hang or lean 1–3 framed prints in palette.",
            "Group objects in odd numbers on one surface."
          ],
          "why": "A few chosen objects make the space personal without clutter.",
          "mistakes": [
            "Filling every surface."
          ]
        },
        {
          "id": "decor.l4.review",
          "title": "Quarterly room review",
          "frequency": {
            "type": "every_n_days",
            "n": 90
          },
          "minutes": 15,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Take an 'after' photo from the same spot as 'before'.",
            "Remove one thing that doesn't fit the style."
          ],
          "why": "Prevents gradual clutter creep.",
          "mistakes": [
            "Only adding, never removing."
          ]
        }
      ]
    }
  ]
}
```

## Style guides

```json
{
  "block": "table",
  "id": "decor.styles",
  "columns": [
    "id",
    "name",
    "palette",
    "materials",
    "key_moves",
    "avoid"
  ],
  "rows": [
    [
      "soft_pastel",
      "Soft pastel",
      "white/cream base; blush, lilac, mint, powder blue",
      "cotton, boucle, light wood, frosted glass",
      "pastel bedding, rounded furniture, cloud/scallop shapes, soft warm lighting",
      "dark heavy wood, black metal"
    ],
    [
      "scandi_minimal",
      "Scandinavian minimal",
      "white, light grey, oatmeal; black accents",
      "pale oak/birch, linen, wool, matte ceramics",
      "clear surfaces, one wool throw, simple lamp, plants",
      "clutter, ornate patterns"
    ],
    [
      "cosy_cottage",
      "Cosy / cottage",
      "cream, sage, dusty rose, warm wood",
      "floral cotton, quilts, rattan, warm wood, ceramics",
      "layered quilts, florals in moderation, books, warm lamps, dried flowers",
      "chrome, stark white light"
    ],
    [
      "japandi",
      "Japandi",
      "warm white, sand, clay, charcoal",
      "oak/walnut, linen, paper, stone, ceramics",
      "low furniture, paper lantern, few objects, natural textures",
      "bright colours, plastic finishes"
    ]
  ]
}
```

## Projects

```json
{
  "block": "table",
  "id": "decor.projects",
  "columns": [
    "id",
    "style",
    "project",
    "steps",
    "cost_tier",
    "materials"
  ],
  "rows": [
    [
      "p1",
      "soft_pastel",
      "Pastel bed corner",
      [
        "choose 2 pastels + white",
        "replace bedding",
        "add scallop or round cushion",
        "add warm lamp",
        "hang soft string lights with strips"
      ],
      "low",
      "bedding, cushion, lamp, strips"
    ],
    [
      "p2",
      "soft_pastel",
      "Accent wall (paint or peel-and-stick)",
      [
        "check tenancy",
        "tape and prep wall",
        "paint 2 coats or apply panels",
        "re-hang items"
      ],
      "mid",
      "paint kit or peel-and-stick panels"
    ],
    [
      "p3",
      "scandi_minimal",
      "Clear-surface desk",
      [
        "empty desk",
        "keep 3 objects max",
        "cable tidy",
        "add plant + lamp"
      ],
      "low",
      "cable ties, plant, lamp"
    ],
    [
      "p4",
      "scandi_minimal",
      "Rug and textile reset",
      [
        "measure floor zone",
        "buy neutral rug sized so front furniture legs sit on it",
        "swap throw to wool/linen"
      ],
      "mid",
      "rug, throw"
    ],
    [
      "p5",
      "cosy_cottage",
      "Reading nook",
      [
        "pick corner",
        "chair or floor cushion",
        "lamp",
        "small shelf for books",
        "quilt"
      ],
      "mid",
      "chair/cushion, lamp, shelf, quilt"
    ],
    [
      "p6",
      "cosy_cottage",
      "Dried-flower and ceramics shelf",
      [
        "clear shelf",
        "group ceramics in odd numbers",
        "add dried flowers",
        "add one framed botanical print"
      ],
      "low",
      "vases, dried flowers, frame"
    ],
    [
      "p7",
      "japandi",
      "Paper lantern and low layout",
      [
        "swap ceiling shade to paper lantern",
        "lower or declutter furniture",
        "one linen throw",
        "one ceramic object"
      ],
      "low",
      "paper lantern shade, linen throw"
    ],
    [
      "p8",
      "japandi",
      "Natural-material refresh",
      [
        "replace plastic storage with wood/woven",
        "add stone or clay object",
        "add one branch or plant"
      ],
      "mid",
      "wooden/woven boxes, ceramic, plant"
    ]
  ],
  "note": "cost_tier is relative (low / mid / high); the user sets amounts per tier in their currency. No prices are suggested."
}
```

## Sources

None; decor content is style convention.

```json
{
  "block": "sources",
  "sources": []
}
```
