# Meal library (lean)

Nutrition track. 38 meals (9 breakfast, 9 lunch, 11 dinner, 9 snack). Each meal has `diet_tags` (omnivore, pescatarian, vegetarian, vegan; the app treats omnivore as allowing all) and `allergens` (gluten, dairy, tree_nut, peanut, egg, soy, sesame, coconut, fish, crustacean; conservative: oats count as gluten, pesto as dairy + tree nuts). Ingredient names also carry plain allergen words in brackets (e.g. 'wm bread (wheat, gluten)') so a free-text allergy filter matching on ingredient names catches them. Allergen data is from typical recipes, not brand labels: users must check labels. Every kcal/protein/carb/fat figure is an ESTIMATE (`"estimate": true`). The user-set calorie floor always applies. Safe-rate reference: NHS advises losing at most 0.5–1 kg a week and not losing weight suddenly with diets; very low calorie intakes need medical supervision.

```json
{
  "block": "programme",
  "id": "nutrition",
  "track": "nutrition",
  "title": "Meals"
}
```

## Items

```json
{
  "block": "items",
  "items": [
    {
      "id": "meal.scale",
      "name": "Kitchen scale",
      "category": "nutrition",
      "track": "nutrition",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "meal.containers",
      "name": "Meal-prep containers",
      "category": "nutrition",
      "track": "nutrition",
      "min_phase": 3,
      "optional": false
    },
    {
      "id": "meal.nonstick_pan",
      "name": "Non-stick pan",
      "category": "nutrition",
      "track": "nutrition",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "meal.baking_tray",
      "name": "Baking tray",
      "category": "nutrition",
      "track": "nutrition",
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
  "programme": "nutrition",
  "levels": [
    {
      "level": 1,
      "name": "Base library and logging",
      "entry": {
        "track": "nutrition",
        "phase": 1,
        "default_logged_days": 0
      },
      "summary": "Phase 1 meals only (min_phase 1).",
      "tasks": [
        {
          "id": "nut.l1.log",
          "title": "Log everything eaten",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 5,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Tick planned meals as eaten; add extras via quick-add.",
            "Running total updates."
          ],
          "why": "The plan, balancer and reduction rules only work with complete logs.",
          "mistakes": [
            "Logging only 'good' days."
          ]
        },
        {
          "id": "nut.l1.eat_plan",
          "title": "Eat the generated plan (swaps allowed)",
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
            "Follow today's plan; swap a meal for another in the same slot if needed.",
            "Never skip meals to 'save' calories."
          ],
          "why": "Regular meals reduce later overeating; NHS advises not skipping meals.",
          "mistakes": [
            "Skipping breakfast then overeating later."
          ],
          "src": [
            "S1"
          ]
        }
      ]
    },
    {
      "level": 2,
      "name": "Portions and variety",
      "entry": {
        "track": "nutrition",
        "phase": 2,
        "default_logged_days": 14
      },
      "summary": "Adds min_phase 2 meals.",
      "tasks": [
        {
          "id": "nut.l2.weigh_portions",
          "title": "Weigh portions",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 3,
          "items": [
            "meal.scale"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Weigh main carb and protein portions for the plan.",
            "Adjust logged grams to actual."
          ],
          "why": "Portion estimates drift; weighing keeps the estimates usable.",
          "mistakes": [
            "Eyeballing oil and nut butters."
          ]
        },
        {
          "id": "nut.l2.veg",
          "title": "Vegetables / fruit count",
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
            "Log portions of fruit and veg (80 g each).",
            "Aim for 5 a day."
          ],
          "why": "NHS 5 A Day; filling for few calories.",
          "mistakes": [
            "Counting juice several times."
          ],
          "src": [
            "S1"
          ]
        }
      ]
    },
    {
      "level": 3,
      "name": "Prep and trend",
      "entry": {
        "track": "nutrition",
        "phase": 3,
        "default_logged_days": 42
      },
      "summary": "Adds min_phase 3 meals.",
      "tasks": [
        {
          "id": "nut.l3.prep",
          "title": "Batch prep",
          "frequency": {
            "type": "times_per_week",
            "times": 2,
            "slot": "any"
          },
          "minutes": 45,
          "items": [
            "meal.containers"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Cook 2–3 planned lunches/dinners in one go.",
            "Label with date; fridge up to the safe storage time on the recipe."
          ],
          "why": "Prepared meals make on-plan days easier.",
          "mistakes": [
            "Prepping more than will be eaten in time."
          ]
        },
        {
          "id": "nut.l3.weekly_check",
          "title": "Weekly weight trend (optional)",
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
            "Same day, time and conditions; log weight.",
            "App shows 4-week trend vs the 0.5–1 kg/week upper safe rate."
          ],
          "why": "NHS: aim to lose 0.5–1 kg a week at most; trend avoids reacting to daily noise.",
          "mistakes": [
            "Weighing daily and reacting to swings."
          ],
          "src": [
            "S1",
            "S2"
          ]
        }
      ]
    }
  ]
}
```

## Meal library (ESTIMATES)

```json
{
  "block": "table",
  "id": "meals.library",
  "estimate": true,
  "allergen_classes": [
    "gluten",
    "dairy",
    "tree_nut",
    "peanut",
    "egg",
    "soy",
    "sesame",
    "coconut",
    "fish",
    "crustacean"
  ],
  "note": "All kcal and macro values are ESTIMATES from typical per-100 g reference values for the listed raw/cooked weights; brands and portions vary. Users can edit any value.",
  "rows": [
    {
      "id": "meal.b01",
      "name": "Overnight oats with skyr and berries",
      "slot": "breakfast",
      "min_phase": 1,
      "diet_tags": [
        "vegetarian"
      ],
      "allergens": [
        "dairy",
        "gluten"
      ],
      "prep_minutes": 5,
      "ingredients": [
        {
          "food": "oats (oats, gluten)",
          "grams": 50
        },
        {
          "food": "skyr (milk, dairy, lactose)",
          "grams": 150
        },
        {
          "food": "berries",
          "grams": 100
        },
        {
          "food": "milk semi (milk, dairy, lactose)",
          "grams": 100
        }
      ],
      "steps": [
        "Mix oats, skyr and milk; top with berries; refrigerate overnight."
      ],
      "estimate": true,
      "kcal": 380,
      "protein_g": 28,
      "carb_g": 55,
      "fat_g": 6
    },
    {
      "id": "meal.b02",
      "name": "Egg-white and spinach scramble on toast",
      "slot": "breakfast",
      "min_phase": 1,
      "diet_tags": [
        "vegetarian"
      ],
      "allergens": [
        "egg",
        "gluten"
      ],
      "prep_minutes": 10,
      "ingredients": [
        {
          "food": "egg (egg)",
          "grams": 50
        },
        {
          "food": "egg white (egg)",
          "grams": 120
        },
        {
          "food": "spinach",
          "grams": 60
        },
        {
          "food": "wm bread (wheat, gluten)",
          "grams": 40
        }
      ],
      "steps": [
        "Wilt spinach in a non-stick pan, add eggs, stir to set; serve on toast."
      ],
      "estimate": true,
      "kcal": 250,
      "protein_g": 26,
      "carb_g": 20,
      "fat_g": 7
    },
    {
      "id": "meal.b03",
      "name": "Skyr bowl with banana and almonds",
      "slot": "breakfast",
      "min_phase": 1,
      "diet_tags": [
        "vegetarian"
      ],
      "allergens": [
        "dairy",
        "tree_nut"
      ],
      "prep_minutes": 3,
      "ingredients": [
        {
          "food": "skyr (milk, dairy, lactose)",
          "grams": 200
        },
        {
          "food": "banana",
          "grams": 100
        },
        {
          "food": "almonds (tree nuts, nuts)",
          "grams": 15
        }
      ],
      "steps": [
        "Slice banana over skyr; add chopped almonds."
      ],
      "estimate": true,
      "kcal": 300,
      "protein_g": 25,
      "carb_g": 34,
      "fat_g": 8
    },
    {
      "id": "meal.b04",
      "name": "Tofu scramble with peppers",
      "slot": "breakfast",
      "min_phase": 2,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "gluten",
        "soy"
      ],
      "prep_minutes": 12,
      "ingredients": [
        {
          "food": "tofu firm (soy, soya)",
          "grams": 150
        },
        {
          "food": "pepper",
          "grams": 80
        },
        {
          "food": "onion",
          "grams": 40
        },
        {
          "food": "olive oil",
          "grams": 5
        },
        {
          "food": "wm bread (wheat, gluten)",
          "grams": 40
        }
      ],
      "steps": [
        "Crumble tofu; fry with onion and pepper in oil; season; serve with toast."
      ],
      "estimate": true,
      "kcal": 400,
      "protein_g": 30,
      "carb_g": 29,
      "fat_g": 20
    },
    {
      "id": "meal.b05",
      "name": "Chia pudding with berries",
      "slot": "breakfast",
      "min_phase": 2,
      "diet_tags": [
        "vegetarian"
      ],
      "allergens": [
        "dairy"
      ],
      "prep_minutes": 5,
      "ingredients": [
        {
          "food": "chia",
          "grams": 25
        },
        {
          "food": "milk semi (milk, dairy, lactose)",
          "grams": 200
        },
        {
          "food": "berries",
          "grams": 80
        }
      ],
      "steps": [
        "Stir chia into milk; rest 2 h or overnight; top with berries."
      ],
      "estimate": true,
      "kcal": 250,
      "protein_g": 12,
      "carb_g": 30,
      "fat_g": 11
    },
    {
      "id": "meal.l01",
      "name": "Chicken, quinoa and roast veg bowl",
      "slot": "lunch",
      "min_phase": 1,
      "diet_tags": [
        "omnivore"
      ],
      "allergens": [],
      "prep_minutes": 30,
      "ingredients": [
        {
          "food": "chicken",
          "grams": 120
        },
        {
          "food": "quinoa cooked",
          "grams": 150
        },
        {
          "food": "courgette",
          "grams": 80
        },
        {
          "food": "pepper",
          "grams": 80
        },
        {
          "food": "olive oil",
          "grams": 5
        }
      ],
      "steps": [
        "Roast veg with oil 20 min; grill chicken; assemble over quinoa."
      ],
      "estimate": true,
      "kcal": 410,
      "protein_g": 35,
      "carb_g": 39,
      "fat_g": 11
    },
    {
      "id": "meal.l02",
      "name": "Tuna salad wrap",
      "slot": "lunch",
      "min_phase": 1,
      "diet_tags": [
        "pescatarian"
      ],
      "allergens": [
        "dairy",
        "fish",
        "gluten"
      ],
      "prep_minutes": 5,
      "ingredients": [
        {
          "food": "tuna water (fish)",
          "grams": 100
        },
        {
          "food": "wrap (wheat, gluten)",
          "grams": 60
        },
        {
          "food": "salad leaves",
          "grams": 40
        },
        {
          "food": "tomato",
          "grams": 60
        },
        {
          "food": "cucumber",
          "grams": 50
        },
        {
          "food": "skyr (milk, dairy, lactose)",
          "grams": 30
        }
      ],
      "steps": [
        "Mix tuna with skyr; fill wrap with leaves, tomato, cucumber."
      ],
      "estimate": true,
      "kcal": 340,
      "protein_g": 35,
      "carb_g": 35,
      "fat_g": 5
    },
    {
      "id": "meal.l03",
      "name": "Lentil and veg soup with bread",
      "slot": "lunch",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "gluten"
      ],
      "prep_minutes": 25,
      "ingredients": [
        {
          "food": "lentils cooked",
          "grams": 200
        },
        {
          "food": "carrot",
          "grams": 80
        },
        {
          "food": "onion",
          "grams": 50
        },
        {
          "food": "passata",
          "grams": 150
        },
        {
          "food": "wm bread (wheat, gluten)",
          "grams": 40
        }
      ],
      "steps": [
        "Simmer onion, carrot, lentils and passata with water 20 min; blend part if wanted."
      ],
      "estimate": true,
      "kcal": 430,
      "protein_g": 27,
      "carb_g": 76,
      "fat_g": 3
    },
    {
      "id": "meal.l04",
      "name": "Chickpea and feta salad",
      "slot": "lunch",
      "min_phase": 2,
      "diet_tags": [
        "vegetarian"
      ],
      "allergens": [
        "dairy"
      ],
      "prep_minutes": 8,
      "ingredients": [
        {
          "food": "chickpeas cooked",
          "grams": 150
        },
        {
          "food": "feta (milk, dairy, lactose)",
          "grams": 30
        },
        {
          "food": "tomato",
          "grams": 100
        },
        {
          "food": "cucumber",
          "grams": 80
        },
        {
          "food": "salad leaves",
          "grams": 40
        },
        {
          "food": "olive oil",
          "grams": 5
        }
      ],
      "steps": [
        "Toss everything; dress with oil and lemon."
      ],
      "estimate": true,
      "kcal": 410,
      "protein_g": 20,
      "carb_g": 50,
      "fat_g": 16
    },
    {
      "id": "meal.l05",
      "name": "Prawn and edamame rice-noodle salad",
      "slot": "lunch",
      "min_phase": 3,
      "diet_tags": [
        "pescatarian"
      ],
      "allergens": [
        "crustacean",
        "gluten",
        "soy"
      ],
      "prep_minutes": 20,
      "ingredients": [
        {
          "food": "prawns (crustacean, shellfish)",
          "grams": 120
        },
        {
          "food": "edamame (soy, soya)",
          "grams": 60
        },
        {
          "food": "rice noodles dry",
          "grams": 50
        },
        {
          "food": "carrot",
          "grams": 60
        },
        {
          "food": "cucumber",
          "grams": 60
        },
        {
          "food": "soy sauce (wheat, gluten, soy, soya)",
          "grams": 15
        }
      ],
      "steps": [
        "Cook noodles; cool; toss with cooked prawns, edamame, veg and soy-lime dressing."
      ],
      "estimate": true,
      "kcal": 400,
      "protein_g": 36,
      "carb_g": 54,
      "fat_g": 4
    },
    {
      "id": "meal.d01",
      "name": "Baked salmon, potatoes and broccoli",
      "slot": "dinner",
      "min_phase": 1,
      "diet_tags": [
        "pescatarian"
      ],
      "allergens": [
        "fish"
      ],
      "prep_minutes": 30,
      "ingredients": [
        {
          "food": "salmon (fish)",
          "grams": 120
        },
        {
          "food": "potato",
          "grams": 200
        },
        {
          "food": "broccoli",
          "grams": 150
        }
      ],
      "steps": [
        "Bake salmon 12–15 min at 200°C; boil potatoes and steam broccoli."
      ],
      "estimate": true,
      "kcal": 450,
      "protein_g": 32,
      "carb_g": 44,
      "fat_g": 16
    },
    {
      "id": "meal.d02",
      "name": "Turkey bolognese with wholewheat pasta",
      "slot": "dinner",
      "min_phase": 1,
      "diet_tags": [
        "omnivore"
      ],
      "allergens": [
        "gluten"
      ],
      "prep_minutes": 30,
      "ingredients": [
        {
          "food": "turkey mince5",
          "grams": 120
        },
        {
          "food": "passata",
          "grams": 200
        },
        {
          "food": "onion",
          "grams": 50
        },
        {
          "food": "mushrooms",
          "grams": 80
        },
        {
          "food": "ww pasta dry (wheat, gluten)",
          "grams": 70
        }
      ],
      "steps": [
        "Brown mince with onion and mushrooms; add passata, simmer 15 min; serve on pasta."
      ],
      "estimate": true,
      "kcal": 500,
      "protein_g": 41,
      "carb_g": 67,
      "fat_g": 8
    },
    {
      "id": "meal.d03",
      "name": "Tofu and veg stir-fry with rice",
      "slot": "dinner",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "gluten",
        "soy"
      ],
      "prep_minutes": 20,
      "ingredients": [
        {
          "food": "tofu firm (soy, soya)",
          "grams": 150
        },
        {
          "food": "mixed veg frozen",
          "grams": 200
        },
        {
          "food": "soy sauce (wheat, gluten, soy, soya)",
          "grams": 15
        },
        {
          "food": "olive oil",
          "grams": 5
        },
        {
          "food": "rice cooked",
          "grams": 150
        }
      ],
      "steps": [
        "Fry tofu cubes until golden; add veg and soy; serve over rice."
      ],
      "estimate": true,
      "kcal": 590,
      "protein_g": 35,
      "carb_g": 69,
      "fat_g": 20
    },
    {
      "id": "meal.d04",
      "name": "Cod with sweet potato and green beans",
      "slot": "dinner",
      "min_phase": 2,
      "diet_tags": [
        "pescatarian"
      ],
      "allergens": [
        "fish"
      ],
      "prep_minutes": 35,
      "ingredients": [
        {
          "food": "cod (fish)",
          "grams": 150
        },
        {
          "food": "sweet potato",
          "grams": 200
        },
        {
          "food": "broccoli",
          "grams": 120
        },
        {
          "food": "olive oil",
          "grams": 5
        }
      ],
      "steps": [
        "Roast sweet potato wedges 25 min; bake cod 12 min; steam greens."
      ],
      "estimate": true,
      "kcal": 380,
      "protein_g": 34,
      "carb_g": 48,
      "fat_g": 7
    },
    {
      "id": "meal.d05",
      "name": "Chicken fajita bowl",
      "slot": "dinner",
      "min_phase": 2,
      "diet_tags": [
        "omnivore"
      ],
      "allergens": [],
      "prep_minutes": 25,
      "ingredients": [
        {
          "food": "chicken",
          "grams": 120
        },
        {
          "food": "pepper",
          "grams": 120
        },
        {
          "food": "onion",
          "grams": 60
        },
        {
          "food": "black beans cooked",
          "grams": 80
        },
        {
          "food": "brown rice cooked",
          "grams": 120
        },
        {
          "food": "olive oil",
          "grams": 5
        }
      ],
      "steps": [
        "Fry sliced chicken, pepper and onion with fajita spice; serve over rice and beans."
      ],
      "estimate": true,
      "kcal": 490,
      "protein_g": 39,
      "carb_g": 60,
      "fat_g": 10
    },
    {
      "id": "meal.d06",
      "name": "Halloumi and veg couscous",
      "slot": "dinner",
      "min_phase": 3,
      "diet_tags": [
        "vegetarian"
      ],
      "allergens": [
        "dairy",
        "gluten"
      ],
      "prep_minutes": 20,
      "ingredients": [
        {
          "food": "halloumi (milk, dairy, lactose)",
          "grams": 60
        },
        {
          "food": "cous cous cooked (wheat, gluten)",
          "grams": 150
        },
        {
          "food": "courgette",
          "grams": 100
        },
        {
          "food": "pepper",
          "grams": 80
        },
        {
          "food": "tomato",
          "grams": 80
        }
      ],
      "steps": [
        "Griddle halloumi and veg; serve over couscous with lemon."
      ],
      "estimate": true,
      "kcal": 420,
      "protein_g": 21,
      "carb_g": 47,
      "fat_g": 16
    },
    {
      "id": "meal.d07",
      "name": "Pesto chicken traybake",
      "slot": "dinner",
      "min_phase": 3,
      "diet_tags": [
        "omnivore"
      ],
      "allergens": [
        "dairy",
        "tree_nut"
      ],
      "prep_minutes": 40,
      "ingredients": [
        {
          "food": "chicken",
          "grams": 130
        },
        {
          "food": "potato",
          "grams": 150
        },
        {
          "food": "courgette",
          "grams": 100
        },
        {
          "food": "tomato",
          "grams": 80
        },
        {
          "food": "pesto (milk, dairy, lactose, tree nuts, nuts)",
          "grams": 15
        }
      ],
      "steps": [
        "Toss everything with pesto; roast 30 min at 200°C."
      ],
      "estimate": true,
      "kcal": 370,
      "protein_g": 35,
      "carb_g": 33,
      "fat_g": 11
    },
    {
      "id": "meal.s01",
      "name": "Apple and peanut butter",
      "slot": "snack",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "peanut"
      ],
      "prep_minutes": 2,
      "ingredients": [
        {
          "food": "apple",
          "grams": 150
        },
        {
          "food": "peanut butter (peanut)",
          "grams": 15
        }
      ],
      "steps": [
        "Slice apple; serve with peanut butter."
      ],
      "estimate": true,
      "kcal": 170,
      "protein_g": 4,
      "carb_g": 24,
      "fat_g": 8
    },
    {
      "id": "meal.s02",
      "name": "Cottage cheese and cucumber rice cakes",
      "slot": "snack",
      "min_phase": 1,
      "diet_tags": [
        "vegetarian"
      ],
      "allergens": [
        "dairy"
      ],
      "prep_minutes": 3,
      "ingredients": [
        {
          "food": "rice cakes",
          "grams": 20
        },
        {
          "food": "cottage low (milk, dairy, lactose)",
          "grams": 100
        },
        {
          "food": "cucumber",
          "grams": 50
        }
      ],
      "steps": [
        "Top rice cakes with cottage cheese and cucumber."
      ],
      "estimate": true,
      "kcal": 160,
      "protein_g": 14,
      "carb_g": 21,
      "fat_g": 2
    },
    {
      "id": "meal.s03",
      "name": "Hummus with carrot and pepper sticks",
      "slot": "snack",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "sesame"
      ],
      "prep_minutes": 5,
      "ingredients": [
        {
          "food": "hummus (sesame)",
          "grams": 50
        },
        {
          "food": "carrot",
          "grams": 80
        },
        {
          "food": "pepper",
          "grams": 80
        }
      ],
      "steps": [
        "Cut veg into sticks; serve with hummus."
      ],
      "estimate": true,
      "kcal": 140,
      "protein_g": 5,
      "carb_g": 20,
      "fat_g": 5
    },
    {
      "id": "meal.s04",
      "name": "Boiled eggs",
      "slot": "snack",
      "min_phase": 1,
      "diet_tags": [
        "vegetarian"
      ],
      "allergens": [
        "egg"
      ],
      "prep_minutes": 10,
      "ingredients": [
        {
          "food": "egg (egg)",
          "grams": 100
        }
      ],
      "steps": [
        "Boil 2 eggs 8–9 min; cool."
      ],
      "estimate": true,
      "kcal": 140,
      "protein_g": 13,
      "carb_g": 1,
      "fat_g": 10
    },
    {
      "id": "meal.s05",
      "name": "Edamame (steamed)",
      "slot": "snack",
      "min_phase": 2,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "soy"
      ],
      "prep_minutes": 5,
      "ingredients": [
        {
          "food": "edamame (soy, soya)",
          "grams": 100
        }
      ],
      "steps": [
        "Steam or microwave frozen edamame; salt lightly."
      ],
      "estimate": true,
      "kcal": 120,
      "protein_g": 12,
      "carb_g": 9,
      "fat_g": 5
    },
    {
      "id": "meal.b06",
      "name": "Tofu scramble with potatoes and spinach",
      "slot": "breakfast",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "soy"
      ],
      "prep_minutes": 20,
      "ingredients": [
        {
          "food": "tofu firm (soy, soya)",
          "grams": 200
        },
        {
          "food": "potato",
          "grams": 200
        },
        {
          "food": "spinach",
          "grams": 60
        },
        {
          "food": "tomato",
          "grams": 80
        },
        {
          "food": "olive oil",
          "grams": 10
        }
      ],
      "steps": [
        "Dice and pan-fry (or microwave then fry) potatoes in oil until golden, about 15 min.",
        "Crumble in tofu with turmeric and pepper; add tomato and spinach until wilted."
      ],
      "estimate": true,
      "kcal": 560,
      "protein_g": 38,
      "carb_g": 45,
      "fat_g": 28
    },
    {
      "id": "meal.b07",
      "name": "Buckwheat porridge with banana and pumpkin seeds",
      "slot": "breakfast",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "soy"
      ],
      "prep_minutes": 15,
      "ingredients": [
        {
          "food": "buckwheat dry",
          "grams": 60
        },
        {
          "food": "soya milk (soy, soya)",
          "grams": 250
        },
        {
          "food": "banana",
          "grams": 120
        },
        {
          "food": "pumpkin seeds",
          "grams": 20
        }
      ],
      "steps": [
        "Simmer buckwheat in soya milk 10–12 min, stirring.",
        "Top with sliced banana and pumpkin seeds."
      ],
      "estimate": true,
      "kcal": 520,
      "protein_g": 23,
      "carb_g": 79,
      "fat_g": 17
    },
    {
      "id": "meal.b08",
      "name": "Gram-flour pancakes with avocado and tomato",
      "slot": "breakfast",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [],
      "prep_minutes": 15,
      "ingredients": [
        {
          "food": "gram flour",
          "grams": 70
        },
        {
          "food": "avocado",
          "grams": 70
        },
        {
          "food": "tomato",
          "grams": 100
        },
        {
          "food": "olive oil",
          "grams": 10
        }
      ],
      "steps": [
        "Whisk gram flour with about 100 ml water and a pinch of salt; rest 5 min.",
        "Cook 2 thin pancakes in oil, 2–3 min a side; top with avocado and tomato."
      ],
      "estimate": true,
      "kcal": 470,
      "protein_g": 18,
      "carb_g": 50,
      "fat_g": 25
    },
    {
      "id": "meal.b09",
      "name": "Sweet potato and black bean breakfast hash",
      "slot": "breakfast",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [],
      "prep_minutes": 20,
      "ingredients": [
        {
          "food": "sweet potato",
          "grams": 200
        },
        {
          "food": "black beans cooked",
          "grams": 120
        },
        {
          "food": "pepper",
          "grams": 80
        },
        {
          "food": "onion",
          "grams": 40
        },
        {
          "food": "olive oil",
          "grams": 10
        },
        {
          "food": "avocado",
          "grams": 50
        }
      ],
      "steps": [
        "Dice sweet potato; fry in oil with onion and pepper 12–15 min.",
        "Add beans to heat through; serve with sliced avocado."
      ],
      "estimate": true,
      "kcal": 540,
      "protein_g": 16,
      "carb_g": 81,
      "fat_g": 18
    },
    {
      "id": "meal.l06",
      "name": "Lentil, brown rice and roast veg bowl",
      "slot": "lunch",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [],
      "prep_minutes": 25,
      "ingredients": [
        {
          "food": "lentils cooked",
          "grams": 150
        },
        {
          "food": "brown rice cooked",
          "grams": 150
        },
        {
          "food": "courgette",
          "grams": 100
        },
        {
          "food": "pepper",
          "grams": 100
        },
        {
          "food": "olive oil",
          "grams": 10
        }
      ],
      "steps": [
        "Roast courgette and pepper with oil 20 min at 200°C.",
        "Serve over rice and lentils with lemon."
      ],
      "estimate": true,
      "kcal": 480,
      "protein_g": 19,
      "carb_g": 74,
      "fat_g": 12
    },
    {
      "id": "meal.l07",
      "name": "Chickpea, potato and spinach curry with rice",
      "slot": "lunch",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "coconut"
      ],
      "prep_minutes": 30,
      "ingredients": [
        {
          "food": "chickpeas cooked",
          "grams": 150
        },
        {
          "food": "potato",
          "grams": 150
        },
        {
          "food": "spinach",
          "grams": 80
        },
        {
          "food": "passata",
          "grams": 150
        },
        {
          "food": "coconut milk light (coconut)",
          "grams": 50
        },
        {
          "food": "rice cooked",
          "grams": 150
        }
      ],
      "steps": [
        "Simmer diced potato in passata, coconut milk and curry spices 15 min.",
        "Add chickpeas and spinach for 5 min; serve with rice."
      ],
      "estimate": true,
      "kcal": 660,
      "protein_g": 25,
      "carb_g": 120,
      "fat_g": 9
    },
    {
      "id": "meal.l08",
      "name": "Black bean, rice and avocado bowl",
      "slot": "lunch",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [],
      "prep_minutes": 10,
      "ingredients": [
        {
          "food": "black beans cooked",
          "grams": 150
        },
        {
          "food": "rice cooked",
          "grams": 150
        },
        {
          "food": "sweetcorn",
          "grams": 80
        },
        {
          "food": "avocado",
          "grams": 70
        },
        {
          "food": "tomato",
          "grams": 80
        }
      ],
      "steps": [
        "Warm beans and sweetcorn with cumin.",
        "Serve over rice with diced tomato and avocado."
      ],
      "estimate": true,
      "kcal": 590,
      "protein_g": 22,
      "carb_g": 102,
      "fat_g": 13
    },
    {
      "id": "meal.l09",
      "name": "Quinoa and edamame salad",
      "slot": "lunch",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "soy"
      ],
      "prep_minutes": 15,
      "ingredients": [
        {
          "food": "quinoa cooked",
          "grams": 180
        },
        {
          "food": "edamame (soy, soya)",
          "grams": 100
        },
        {
          "food": "carrot",
          "grams": 60
        },
        {
          "food": "cucumber",
          "grams": 80
        },
        {
          "food": "olive oil",
          "grams": 10
        }
      ],
      "steps": [
        "Cook and cool quinoa; defrost edamame.",
        "Toss with grated carrot, cucumber, oil and lemon."
      ],
      "estimate": true,
      "kcal": 460,
      "protein_g": 21,
      "carb_g": 56,
      "fat_g": 19
    },
    {
      "id": "meal.d08",
      "name": "Tofu, potato and broccoli traybake",
      "slot": "dinner",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "soy"
      ],
      "prep_minutes": 40,
      "ingredients": [
        {
          "food": "tofu firm (soy, soya)",
          "grams": 180
        },
        {
          "food": "potato",
          "grams": 250
        },
        {
          "food": "broccoli",
          "grams": 150
        },
        {
          "food": "olive oil",
          "grams": 10
        }
      ],
      "steps": [
        "Toss cubed potato and tofu with oil and paprika; roast 25 min at 200°C.",
        "Add broccoli for the last 10 min."
      ],
      "estimate": true,
      "kcal": 590,
      "protein_g": 38,
      "carb_g": 57,
      "fat_g": 27
    },
    {
      "id": "meal.d09",
      "name": "Lentil bolognese with rice pasta",
      "slot": "dinner",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [],
      "prep_minutes": 30,
      "ingredients": [
        {
          "food": "lentils cooked",
          "grams": 150
        },
        {
          "food": "passata",
          "grams": 200
        },
        {
          "food": "onion",
          "grams": 60
        },
        {
          "food": "mushrooms",
          "grams": 80
        },
        {
          "food": "rice pasta dry",
          "grams": 80
        },
        {
          "food": "olive oil",
          "grams": 5
        }
      ],
      "steps": [
        "Fry onion and mushrooms in oil; add lentils and passata; simmer 15 min.",
        "Cook rice pasta per pack; combine."
      ],
      "estimate": true,
      "kcal": 610,
      "protein_g": 25,
      "carb_g": 111,
      "fat_g": 8
    },
    {
      "id": "meal.d10",
      "name": "Black bean chilli with rice and avocado",
      "slot": "dinner",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [],
      "prep_minutes": 30,
      "ingredients": [
        {
          "food": "black beans cooked",
          "grams": 200
        },
        {
          "food": "passata",
          "grams": 200
        },
        {
          "food": "onion",
          "grams": 60
        },
        {
          "food": "pepper",
          "grams": 100
        },
        {
          "food": "rice cooked",
          "grams": 180
        },
        {
          "food": "avocado",
          "grams": 50
        }
      ],
      "steps": [
        "Fry onion and pepper; add beans, passata and chilli/cumin; simmer 15 min.",
        "Serve over rice with avocado."
      ],
      "estimate": true,
      "kcal": 690,
      "protein_g": 28,
      "carb_g": 124,
      "fat_g": 10
    },
    {
      "id": "meal.d11",
      "name": "Jacket potato with spiced chickpeas and salad",
      "slot": "dinner",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [],
      "prep_minutes": 15,
      "ingredients": [
        {
          "food": "potato",
          "grams": 300
        },
        {
          "food": "chickpeas cooked",
          "grams": 150
        },
        {
          "food": "olive oil",
          "grams": 10
        },
        {
          "food": "salad leaves",
          "grams": 50
        },
        {
          "food": "tomato",
          "grams": 80
        }
      ],
      "steps": [
        "Bake or microwave the potato until soft (about 8–10 min microwave, 60 min oven).",
        "Pan-fry chickpeas in oil with paprika; serve with salad."
      ],
      "estimate": true,
      "kcal": 590,
      "protein_g": 21,
      "carb_g": 97,
      "fat_g": 14
    },
    {
      "id": "meal.s06",
      "name": "Banana and pumpkin seeds",
      "slot": "snack",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [],
      "prep_minutes": 2,
      "ingredients": [
        {
          "food": "banana",
          "grams": 120
        },
        {
          "food": "pumpkin seeds",
          "grams": 25
        }
      ],
      "steps": [
        "Slice banana; sprinkle seeds."
      ],
      "estimate": true,
      "kcal": 250,
      "protein_g": 9,
      "carb_g": 30,
      "fat_g": 13
    },
    {
      "id": "meal.s07",
      "name": "Roasted chickpeas",
      "slot": "snack",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [],
      "prep_minutes": 30,
      "ingredients": [
        {
          "food": "chickpeas cooked",
          "grams": 120
        },
        {
          "food": "olive oil",
          "grams": 5
        }
      ],
      "steps": [
        "Dry chickpeas; toss with oil and spices; roast 25–30 min at 200°C until crisp."
      ],
      "estimate": true,
      "kcal": 240,
      "protein_g": 11,
      "carb_g": 33,
      "fat_g": 8
    },
    {
      "id": "meal.s08",
      "name": "Rice cakes with avocado and tomato",
      "slot": "snack",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [],
      "prep_minutes": 3,
      "ingredients": [
        {
          "food": "rice cakes",
          "grams": 20
        },
        {
          "food": "avocado",
          "grams": 60
        },
        {
          "food": "tomato",
          "grams": 50
        }
      ],
      "steps": [
        "Mash avocado onto rice cakes; top with tomato."
      ],
      "estimate": true,
      "kcal": 180,
      "protein_g": 3,
      "carb_g": 23,
      "fat_g": 9
    },
    {
      "id": "meal.s09",
      "name": "Soya yogurt with berries and sunflower seeds",
      "slot": "snack",
      "min_phase": 1,
      "diet_tags": [
        "vegan",
        "vegetarian"
      ],
      "allergens": [
        "soy"
      ],
      "prep_minutes": 2,
      "ingredients": [
        {
          "food": "soya yogurt (soy, soya)",
          "grams": 150
        },
        {
          "food": "berries",
          "grams": 80
        },
        {
          "food": "sunflower seeds",
          "grams": 15
        }
      ],
      "steps": [
        "Top yogurt with berries and seeds."
      ],
      "estimate": true,
      "kcal": 200,
      "protein_g": 10,
      "carb_g": 16,
      "fat_g": 11
    }
  ]
}
```

## Safety rules (binding on the generator)

```json
{
  "block": "table",
  "id": "nutrition.rules",
  "rows": [
    {
      "rule": "calorie_floor",
      "detail": "User-set floor (q.cal_floor) is required at setup and never suggested by the app. No plan, balancer adjustment or target reduction may go below it; if the library can't fill a day above the floor, add a top-up snack."
    },
    {
      "rule": "max_loss_rate",
      "detail": "If the 4-week weight trend shows loss faster than 1 kg/week, pause target reduction (NHS safe-rate upper bound).",
      "src": [
        "S1",
        "S2"
      ]
    },
    {
      "rule": "very_low_calorie",
      "detail": "Very low calorie diets (NHS: under 800 or 1200 kcal) are only for some people under dietitian/medical supervision. If the user sets a floor at or below 1200 kcal, show one neutral line: 'Intakes at this level need medical supervision (NHS).' and require confirmation.",
      "src": [
        "S2"
      ]
    },
    {
      "rule": "no_crash_diets",
      "detail": "No fasting days, meal skipping, liquid-only days or single-food plans in the generator."
    },
    {
      "rule": "eating_disorder",
      "detail": "Questionnaire asks; if yes, show 'Speak to a healthcare professional before using calorie targets (NHS).' and default the target-reduction feature off.",
      "src": [
        "S2"
      ]
    }
  ]
}
```

## Sources

- [S1] NHS: Tips to help you lose weight: https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/tips-to-help-you-lose-weight/
- [S2] NHS: Overweight and obesity in adults (safe loss rate; very low calorie diets): https://www.nhs.uk/conditions/overweight-and-obesity/

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "NHS: Tips to help you lose weight",
      "url": "https://www.nhs.uk/live-well/healthy-weight/managing-your-weight/tips-to-help-you-lose-weight/"
    },
    {
      "id": "S2",
      "title": "NHS: Overweight and obesity in adults (safe loss rate; very low calorie diets)",
      "url": "https://www.nhs.uk/conditions/overweight-and-obesity/"
    }
  ]
}
```
