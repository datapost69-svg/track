# Aesthetic presets (bundles)

The user can pick one of four aesthetics as an easy start (classic femboy, soft femboy, twink, androgynous bisexual): the bundle fills every area (lifestyle routines, fashion, body goal, fitness emphasis, sexual-wellness defaults, body hair, skincare, hair, makeup, decor) with defaults by referencing existing ids. `aes.custom` fills nothing. Nothing is hidden: every area keeps its full options. Table rows are referenced as {table, key} (key = first column, or `skin_type` for skincare branches). Skin type always comes from `q.skin_type`; product defaults are listed per skin type. Later changes are stored as overrides, one field at a time, so the bundle stays the base.

```json
{
  "block": "programme",
  "id": "aesthetic-presets",
  "track": "lifestyle",
  "title": "Aesthetic presets"
}
```

## Bundles

```json
{
  "block": "bundles",
  "bundles": [
    {
      "id": "aes.classic_femboy",
      "title": "Classic femboy",
      "summary": "Skirts, thigh-high socks, oversized knits and pastels; glute/hip and waist-shape goals; makeup on.",
      "lifestyle": {
        "programmes": [
          {
            "programme": "skincare",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "haircare",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "posture-gait",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "style",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "makeup",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "body-hair-maintenance",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "decor",
            "on": true,
            "start_level": 1
          }
        ],
        "voice": {
          "on": true,
          "goal": "goal.voice_softer",
          "start_level": 1
        },
        "slot_preferences": {
          "am": [
            "pg.l1.wall_stand",
            "skin.l1.cleanse_am",
            "skin.l1.spf"
          ],
          "pm": [
            "skin.l1.cleanse_pm",
            "skin.l1.moisturise",
            "decor.l1.reset"
          ]
        },
        "note": "Frequencies come from each task's own `frequency`; the bundle only sets which programmes are on, the start level, and a preferred am/pm slot for tasks whose slot is 'any'. Time-of-day clock times come from q.schedule (blocked times), not from the bundle."
      },
      "body": {
        "look_preset": "body.classic_femboy",
        "goal_presets": [
          "body.goal.rounder_glutes",
          "body.goal.slimmer_waist",
          "body.goal.posture"
        ],
        "goal_templates": [
          "goal.skincare_consistent",
          "goal.smooth_maintenance",
          "goal.posture_walk",
          "goal.capsule",
          "goal.makeup_soft_look"
        ],
        "safety": "BMI band stays >= 18.5 and intake never below q.cal_floor (body-goals.md safety rules apply to every preset)."
      },
      "fitness_emphasis": {
        "from": "body.classic_femboy",
        "weights": {
          "lower_body": 0.4,
          "core": 0.2,
          "mobility": 0.2,
          "cardio": 0.15,
          "upper_light": 0.05,
          "maps_to": "fitness.md blocks",
          "sum": 1.0
        }
      },
      "sexual": {
        "programme": "sexual-wellness",
        "on": true,
        "start_level": 1,
        "tasks_on": [
          "sw.l1.pf_long",
          "sw.l1.pf_quick",
          "sw.l1.reverse",
          "sw.l1.gear_care"
        ],
        "goal": "goal.pelvic_floor",
        "unlock_later": [
          "sw.l2.pf_positions",
          "sw.l2.functional"
        ],
        "pairing": {
          "fitness": [
            "pg.l2.glute_bridge",
            "pg.l2.hip_flexor"
          ],
          "mobility": [
            "fit.l1.mobility"
          ],
          "rule": "pelvic-floor sets can follow lower-body or bridge sessions; down-training (sw.l1.reverse) stays in the pm slot."
        },
        "note": "Wellness ids only (pelvic floor, relaxation, hygiene, gear care). The user's own library categories are untouched by bundles. Level progression follows the normal phase gate."
      },
      "body_hair": {
        "preset": "bhm.smooth_all_over"
      },
      "skincare": {
        "branch": {
          "table": "skincare.branches",
          "key": "<q.skin_type>"
        },
        "start_level": 1,
        "product_defaults_by_skin_type": {
          "dry": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.lrp_toleriane",
                "sp.cl.lancome_mousse"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_cream",
              "alternatives": [
                "sp.mo.ole_strength"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.eucerin_urea10",
                "sp.bd.weleda_skinfood"
              ]
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.fab_pads",
                "sp.bh.ameliorate_ff"
              ]
            }
          },
          "oily": {
            "cleanser": {
              "default": "sp.cl.cerave_foaming",
              "alternatives": [
                "sp.cl.lrp_effaclar"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_oilcontrol",
              "alternatives": [
                "sp.mo.cetaphil_daily"
              ]
            },
            "spf": {
              "default": "sp.spf.lrp_uvmune",
              "alternatives": [
                "sp.spf.lrp_oilcontrol",
                "sp.spf.supergoop_unseen"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": []
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.inkey_bodystick",
                "sp.bh.fab_pads"
              ]
            }
          },
          "combination": {
            "cleanser": {
              "default": "sp.cl.cerave_foaming",
              "alternatives": [
                "sp.cl.lrp_effaclar"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_oilcontrol",
              "alternatives": [
                "sp.mo.lrp_toleriane_fluid",
                "sp.mo.cetaphil_daily"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.lrp_uvmune",
                "sp.spf.lrp_oilcontrol"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": []
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.inkey_bodystick",
                "sp.bh.fab_pads"
              ]
            }
          },
          "sensitive": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.lrp_toleriane"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_cream",
              "alternatives": [
                "sp.mo.lrp_toleriane_fluid"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.hellosunday",
              "alternatives": [
                "sp.lp.aesop"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.lrp_lipikar"
              ]
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.ameliorate_ff",
              "alternatives": []
            }
          },
          "normal": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.cerave_foaming",
                "sp.cl.lrp_toleriane"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.lrp_toleriane_fluid",
              "alternatives": [
                "sp.mo.cetaphil_daily",
                "sp.mo.ole_strength"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.eucerin_urea10"
              ]
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.inkey_bodystick",
                "sp.bh.fab_pads"
              ]
            }
          }
        },
        "note": "Budget-tier first, then cheapest verified price. Actives (vitamin C, retinoid, exfoliant) are never bundle defaults; they unlock at skincare level 3 after the patch test."
      },
      "hair": {
        "default": "hair.preset.curtain_mid",
        "alternates": [
          "hair.preset.long_face_framing",
          "hair.preset.soft_bob"
        ]
      },
      "makeup": {
        "enabled": true,
        "goal": "goal.makeup_soft_look",
        "level": 3
      },
      "style": {
        "direction": "classic_femboy",
        "silhouette": {
          "table": "style.silhouettes",
          "key": "classic_femboy"
        },
        "palette": {
          "table": "style.palettes",
          "key": "soft_pastel"
        },
        "palette_alt": {
          "table": "style.palettes",
          "key": "warm_neutral"
        },
        "outfits": [
          {
            "table": "style.outfit_formulas",
            "key": "f4"
          },
          {
            "table": "style.outfit_formulas",
            "key": "f5"
          },
          {
            "table": "style.outfit_formulas",
            "key": "f6"
          }
        ],
        "next_buy_order": [
          {
            "table": "style.next_buy_rules",
            "key": 1
          },
          {
            "table": "style.next_buy_rules",
            "key": 2
          },
          {
            "table": "style.next_buy_rules",
            "key": 3
          },
          {
            "table": "style.next_buy_rules",
            "key": 7
          },
          {
            "table": "style.next_buy_rules",
            "key": 6
          },
          {
            "table": "style.next_buy_rules",
            "key": 4
          },
          {
            "table": "style.next_buy_rules",
            "key": 8
          },
          {
            "table": "style.next_buy_rules",
            "key": 5
          },
          {
            "table": "style.next_buy_rules",
            "key": 9
          },
          {
            "table": "style.next_buy_rules",
            "key": 10
          }
        ]
      },
      "decor": {
        "optional": true,
        "style": {
          "table": "decor.styles",
          "key": "soft_pastel"
        }
      }
    },
    {
      "id": "aes.soft_femboy",
      "title": "Soft femboy",
      "summary": "Soft knits, cosy layers, muted pastels; relaxed shape with mobility focus; light makeup.",
      "lifestyle": {
        "programmes": [
          {
            "programme": "skincare",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "haircare",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "posture-gait",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "style",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "makeup",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "body-hair-maintenance",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "decor",
            "on": true,
            "start_level": 1
          }
        ],
        "voice": {
          "on": true,
          "goal": "goal.voice_softer",
          "start_level": 1
        },
        "slot_preferences": {
          "am": [
            "skin.l1.cleanse_am",
            "skin.l1.spf",
            "fit.l1.mobility"
          ],
          "pm": [
            "skin.l1.cleanse_pm",
            "skin.l1.moisturise",
            "skin.l2.body_moist",
            "decor.l1.reset"
          ]
        },
        "note": "Frequencies come from each task's own `frequency`; the bundle only sets which programmes are on, the start level, and a preferred am/pm slot for tasks whose slot is 'any'. Time-of-day clock times come from q.schedule (blocked times), not from the bundle."
      },
      "body": {
        "look_preset": "body.soft_femboy",
        "goal_presets": [
          "body.goal.posture",
          "body.goal.rounder_glutes"
        ],
        "goal_templates": [
          "goal.skincare_consistent",
          "goal.smooth_maintenance",
          "goal.capsule",
          "goal.room_redo"
        ],
        "safety": "BMI band stays >= 18.5 and intake never below q.cal_floor (body-goals.md safety rules apply to every preset)."
      },
      "fitness_emphasis": {
        "from": "body.soft_femboy",
        "weights": {
          "mobility": 0.35,
          "lower_body": 0.3,
          "cardio": 0.2,
          "core": 0.15,
          "maps_to": "fitness.md blocks",
          "sum": 1.0
        }
      },
      "sexual": {
        "programme": "sexual-wellness",
        "on": true,
        "start_level": 1,
        "tasks_on": [
          "sw.l1.pf_long",
          "sw.l1.pf_quick",
          "sw.l1.reverse",
          "sw.l1.gear_care"
        ],
        "goal": "goal.pelvic_floor",
        "unlock_later": [
          "sw.l2.pf_positions"
        ],
        "pairing": {
          "fitness": [
            "fit.l1.mobility",
            "fit.l2.stretch"
          ],
          "mobility": [
            "pg.l2.hip_flexor",
            "pg.l2.ninety_ninety"
          ],
          "rule": "relaxation and down-training pair with pm stretching; pelvic-floor sets fit any slot."
        },
        "note": "Wellness ids only (pelvic floor, relaxation, hygiene, gear care). The user's own library categories are untouched by bundles. Level progression follows the normal phase gate."
      },
      "body_hair": {
        "preset": "bhm.except_pubic"
      },
      "skincare": {
        "branch": {
          "table": "skincare.branches",
          "key": "<q.skin_type>"
        },
        "start_level": 1,
        "product_defaults_by_skin_type": {
          "dry": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.lrp_toleriane",
                "sp.cl.lancome_mousse"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_cream",
              "alternatives": [
                "sp.mo.ole_strength"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.eucerin_urea10",
                "sp.bd.weleda_skinfood"
              ]
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.fab_pads",
                "sp.bh.ameliorate_ff"
              ]
            }
          },
          "oily": {
            "cleanser": {
              "default": "sp.cl.cerave_foaming",
              "alternatives": [
                "sp.cl.lrp_effaclar"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_oilcontrol",
              "alternatives": [
                "sp.mo.cetaphil_daily"
              ]
            },
            "spf": {
              "default": "sp.spf.lrp_uvmune",
              "alternatives": [
                "sp.spf.lrp_oilcontrol",
                "sp.spf.supergoop_unseen"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": []
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.inkey_bodystick",
                "sp.bh.fab_pads"
              ]
            }
          },
          "combination": {
            "cleanser": {
              "default": "sp.cl.cerave_foaming",
              "alternatives": [
                "sp.cl.lrp_effaclar"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_oilcontrol",
              "alternatives": [
                "sp.mo.lrp_toleriane_fluid",
                "sp.mo.cetaphil_daily"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.lrp_uvmune",
                "sp.spf.lrp_oilcontrol"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": []
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.inkey_bodystick",
                "sp.bh.fab_pads"
              ]
            }
          },
          "sensitive": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.lrp_toleriane"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_cream",
              "alternatives": [
                "sp.mo.lrp_toleriane_fluid"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.hellosunday",
              "alternatives": [
                "sp.lp.aesop"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.lrp_lipikar"
              ]
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.ameliorate_ff",
              "alternatives": []
            }
          },
          "normal": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.cerave_foaming",
                "sp.cl.lrp_toleriane"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.lrp_toleriane_fluid",
              "alternatives": [
                "sp.mo.cetaphil_daily",
                "sp.mo.ole_strength"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.eucerin_urea10"
              ]
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.inkey_bodystick",
                "sp.bh.fab_pads"
              ]
            }
          }
        },
        "note": "Budget-tier first, then cheapest verified price. Actives (vitamin C, retinoid, exfoliant) are never bundle defaults; they unlock at skincare level 3 after the patch test."
      },
      "hair": {
        "default": "hair.preset.soft_bob",
        "alternates": [
          "hair.preset.curtain_mid",
          "hair.preset.fluffy_fringe"
        ]
      },
      "makeup": {
        "enabled": true,
        "goal": "goal.makeup_soft_look",
        "level": 2
      },
      "style": {
        "direction": "soft_femboy",
        "silhouette": {
          "table": "style.silhouettes",
          "key": "soft_femboy"
        },
        "palette": {
          "table": "style.palettes",
          "key": "studio_soft"
        },
        "palette_alt": {
          "table": "style.palettes",
          "key": "warm_neutral"
        },
        "outfits": [
          {
            "table": "style.outfit_formulas",
            "key": "f11"
          },
          {
            "table": "style.outfit_formulas",
            "key": "f12"
          },
          {
            "table": "style.outfit_formulas",
            "key": "f13"
          }
        ],
        "next_buy_order": [
          {
            "table": "style.next_buy_rules",
            "key": 1
          },
          {
            "table": "style.next_buy_rules",
            "key": 2
          },
          {
            "table": "style.next_buy_rules",
            "key": 3
          },
          {
            "table": "style.next_buy_rules",
            "key": 5
          },
          {
            "table": "style.next_buy_rules",
            "key": 7
          },
          {
            "table": "style.next_buy_rules",
            "key": 4
          },
          {
            "table": "style.next_buy_rules",
            "key": 6
          },
          {
            "table": "style.next_buy_rules",
            "key": 8
          },
          {
            "table": "style.next_buy_rules",
            "key": 9
          },
          {
            "table": "style.next_buy_rules",
            "key": 10
          }
        ]
      },
      "decor": {
        "optional": true,
        "style": {
          "table": "decor.styles",
          "key": "cosy_cottage"
        }
      }
    },
    {
      "id": "aes.twink",
      "title": "Twink",
      "summary": "Fitted, short hems, bright or casual-sporty; lean and light frame with cardio focus; minimal makeup.",
      "lifestyle": {
        "programmes": [
          {
            "programme": "skincare",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "haircare",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "posture-gait",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "style",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "body-hair-maintenance",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "decor",
            "on": true,
            "start_level": 1
          }
        ],
        "voice": {
          "on": false,
          "goal": null,
          "start_level": null
        },
        "slot_preferences": {
          "am": [
            "skin.l1.cleanse_am",
            "skin.l1.spf",
            "fit.l1.walk"
          ],
          "pm": [
            "skin.l1.cleanse_pm",
            "skin.l1.moisturise"
          ]
        },
        "note": "Frequencies come from each task's own `frequency`; the bundle only sets which programmes are on, the start level, and a preferred am/pm slot for tasks whose slot is 'any'. Time-of-day clock times come from q.schedule (blocked times), not from the bundle."
      },
      "body": {
        "look_preset": "body.slim_twink",
        "goal_presets": [
          "body.goal.lean_weight",
          "body.goal.softer_upper"
        ],
        "goal_templates": [
          "goal.skincare_consistent",
          "goal.smooth_maintenance",
          "goal.active_150",
          "goal.capsule"
        ],
        "safety": "BMI band stays >= 18.5 and intake never below q.cal_floor (body-goals.md safety rules apply to every preset)."
      },
      "fitness_emphasis": {
        "from": "body.slim_twink",
        "weights": {
          "cardio": 0.35,
          "mobility": 0.25,
          "lower_body": 0.2,
          "core": 0.15,
          "upper_light": 0.05,
          "maps_to": "fitness.md blocks",
          "sum": 1.0
        }
      },
      "sexual": {
        "programme": "sexual-wellness",
        "on": true,
        "start_level": 1,
        "tasks_on": [
          "sw.l1.pf_long",
          "sw.l1.pf_quick",
          "sw.l1.reverse",
          "sw.l1.gear_care"
        ],
        "goal": "goal.pelvic_floor",
        "unlock_later": [
          "sw.l2.pf_positions",
          "sw.l2.functional"
        ],
        "pairing": {
          "fitness": [
            "fit.l1.walk",
            "fit.l3.circuit"
          ],
          "mobility": [
            "fit.l1.mobility",
            "pg.l2.hip_flexor"
          ],
          "rule": "pelvic-floor sets can follow cardio or circuit sessions; keep sw.l3.rest_day rule when level 3 unlocks."
        },
        "note": "Wellness ids only (pelvic floor, relaxation, hygiene, gear care). The user's own library categories are untouched by bundles. Level progression follows the normal phase gate."
      },
      "body_hair": {
        "preset": "bhm.smooth_all_over"
      },
      "skincare": {
        "branch": {
          "table": "skincare.branches",
          "key": "<q.skin_type>"
        },
        "start_level": 1,
        "product_defaults_by_skin_type": {
          "dry": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.lrp_toleriane",
                "sp.cl.lancome_mousse"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_cream",
              "alternatives": [
                "sp.mo.ole_strength"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.eucerin_urea10",
                "sp.bd.weleda_skinfood"
              ]
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.fab_pads",
                "sp.bh.ameliorate_ff"
              ]
            }
          },
          "oily": {
            "cleanser": {
              "default": "sp.cl.cerave_foaming",
              "alternatives": [
                "sp.cl.lrp_effaclar"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_oilcontrol",
              "alternatives": [
                "sp.mo.cetaphil_daily"
              ]
            },
            "spf": {
              "default": "sp.spf.lrp_uvmune",
              "alternatives": [
                "sp.spf.lrp_oilcontrol",
                "sp.spf.supergoop_unseen"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": []
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.inkey_bodystick",
                "sp.bh.fab_pads"
              ]
            }
          },
          "combination": {
            "cleanser": {
              "default": "sp.cl.cerave_foaming",
              "alternatives": [
                "sp.cl.lrp_effaclar"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_oilcontrol",
              "alternatives": [
                "sp.mo.lrp_toleriane_fluid",
                "sp.mo.cetaphil_daily"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.lrp_uvmune",
                "sp.spf.lrp_oilcontrol"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": []
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.inkey_bodystick",
                "sp.bh.fab_pads"
              ]
            }
          },
          "sensitive": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.lrp_toleriane"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_cream",
              "alternatives": [
                "sp.mo.lrp_toleriane_fluid"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.hellosunday",
              "alternatives": [
                "sp.lp.aesop"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.lrp_lipikar"
              ]
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.ameliorate_ff",
              "alternatives": []
            }
          },
          "normal": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.cerave_foaming",
                "sp.cl.lrp_toleriane"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.lrp_toleriane_fluid",
              "alternatives": [
                "sp.mo.cetaphil_daily",
                "sp.mo.ole_strength"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.eucerin_urea10"
              ]
            },
            "bodyhair_aftercare": {
              "default": "sp.bh.cerave_sa",
              "alternatives": [
                "sp.bh.inkey_bodystick",
                "sp.bh.fab_pads"
              ]
            }
          }
        },
        "note": "Budget-tier first, then cheapest verified price. Actives (vitamin C, retinoid, exfoliant) are never bundle defaults; they unlock at skincare level 3 after the patch test."
      },
      "hair": {
        "default": "hair.preset.fluffy_fringe",
        "alternates": [
          "hair.preset.messy_crop",
          "hair.preset.middle_part_flow"
        ]
      },
      "makeup": {
        "enabled": true,
        "goal": "goal.makeup_natural",
        "level": 1
      },
      "style": {
        "direction": "twink",
        "silhouette": {
          "table": "style.silhouettes",
          "key": "twink"
        },
        "palette": {
          "table": "style.palettes",
          "key": "clean_bright"
        },
        "palette_alt": {
          "table": "style.palettes",
          "key": "soft_pastel"
        },
        "outfits": [
          {
            "table": "style.outfit_formulas",
            "key": "f7"
          },
          {
            "table": "style.outfit_formulas",
            "key": "f8"
          },
          {
            "table": "style.outfit_formulas",
            "key": "f9"
          },
          {
            "table": "style.outfit_formulas",
            "key": "f16"
          }
        ],
        "next_buy_order": [
          {
            "table": "style.next_buy_rules",
            "key": 1
          },
          {
            "table": "style.next_buy_rules",
            "key": 2
          },
          {
            "table": "style.next_buy_rules",
            "key": 3
          },
          {
            "table": "style.next_buy_rules",
            "key": 6
          },
          {
            "table": "style.next_buy_rules",
            "key": 4
          },
          {
            "table": "style.next_buy_rules",
            "key": 8
          },
          {
            "table": "style.next_buy_rules",
            "key": 5
          },
          {
            "table": "style.next_buy_rules",
            "key": 9
          },
          {
            "table": "style.next_buy_rules",
            "key": 10
          }
        ]
      },
      "decor": {
        "optional": true,
        "style": {
          "table": "decor.styles",
          "key": "scandi_minimal"
        }
      }
    },
    {
      "id": "aes.androgynous_bisexual",
      "title": "Androgynous bisexual",
      "summary": "Mixed masc and fem pieces, tailored plus soft; neutral or bold palette; balanced lean build; makeup off by default.",
      "lifestyle": {
        "programmes": [
          {
            "programme": "skincare",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "haircare",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "posture-gait",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "style",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "body-hair-maintenance",
            "on": true,
            "start_level": 1
          },
          {
            "programme": "decor",
            "on": true,
            "start_level": 1
          }
        ],
        "voice": {
          "on": false,
          "goal": null,
          "start_level": null
        },
        "slot_preferences": {
          "am": [
            "pg.l1.wall_stand",
            "skin.l1.cleanse_am",
            "skin.l1.spf"
          ],
          "pm": [
            "skin.l1.cleanse_pm",
            "skin.l1.moisturise"
          ]
        },
        "note": "Frequencies come from each task's own `frequency`; the bundle only sets which programmes are on, the start level, and a preferred am/pm slot for tasks whose slot is 'any'. Time-of-day clock times come from q.schedule (blocked times), not from the bundle."
      },
      "body": {
        "look_preset": "body.lean_androgynous",
        "goal_presets": [
          "body.goal.posture",
          "body.goal.lean_weight"
        ],
        "goal_templates": [
          "goal.skincare_consistent",
          "goal.posture_walk",
          "goal.active_150",
          "goal.capsule"
        ],
        "safety": "BMI band stays >= 18.5 and intake never below q.cal_floor (body-goals.md safety rules apply to every preset)."
      },
      "fitness_emphasis": {
        "from": "body.lean_androgynous",
        "weights": {
          "cardio": 0.3,
          "lower_body": 0.25,
          "mobility": 0.2,
          "core": 0.15,
          "upper_light": 0.1,
          "maps_to": "fitness.md blocks",
          "sum": 1.0
        }
      },
      "sexual": {
        "programme": "sexual-wellness",
        "on": true,
        "start_level": 1,
        "tasks_on": [
          "sw.l1.pf_long",
          "sw.l1.pf_quick",
          "sw.l1.reverse",
          "sw.l1.gear_care"
        ],
        "goal": "goal.pelvic_floor",
        "unlock_later": [
          "sw.l2.functional"
        ],
        "pairing": {
          "fitness": [
            "fit.l2.flow",
            "fit.l3.circuit"
          ],
          "mobility": [
            "fit.l1.mobility",
            "pg.l2.hip_flexor"
          ],
          "rule": "pelvic-floor sets can follow any fitness session; no partner or orientation assumptions in defaults."
        },
        "note": "Wellness ids only (pelvic floor, relaxation, hygiene, gear care). The user's own library categories are untouched by bundles. Level progression follows the normal phase gate."
      },
      "body_hair": {
        "preset": "bhm.light_hair"
      },
      "skincare": {
        "branch": {
          "table": "skincare.branches",
          "key": "<q.skin_type>"
        },
        "start_level": 1,
        "product_defaults_by_skin_type": {
          "dry": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.lrp_toleriane",
                "sp.cl.lancome_mousse"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_cream",
              "alternatives": [
                "sp.mo.ole_strength"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.eucerin_urea10",
                "sp.bd.weleda_skinfood"
              ]
            }
          },
          "oily": {
            "cleanser": {
              "default": "sp.cl.cerave_foaming",
              "alternatives": [
                "sp.cl.lrp_effaclar"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_oilcontrol",
              "alternatives": [
                "sp.mo.cetaphil_daily"
              ]
            },
            "spf": {
              "default": "sp.spf.lrp_uvmune",
              "alternatives": [
                "sp.spf.lrp_oilcontrol",
                "sp.spf.supergoop_unseen"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": []
            }
          },
          "combination": {
            "cleanser": {
              "default": "sp.cl.cerave_foaming",
              "alternatives": [
                "sp.cl.lrp_effaclar"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_oilcontrol",
              "alternatives": [
                "sp.mo.lrp_toleriane_fluid",
                "sp.mo.cetaphil_daily"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.lrp_uvmune",
                "sp.spf.lrp_oilcontrol"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": []
            }
          },
          "sensitive": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.lrp_toleriane"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.cerave_cream",
              "alternatives": [
                "sp.mo.lrp_toleriane_fluid"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.hellosunday",
              "alternatives": [
                "sp.lp.aesop"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.lrp_lipikar"
              ]
            }
          },
          "normal": {
            "cleanser": {
              "default": "sp.cl.cerave_hydrating",
              "alternatives": [
                "sp.cl.cerave_foaming",
                "sp.cl.lrp_toleriane"
              ]
            },
            "moisturiser": {
              "default": "sp.mo.lrp_toleriane_fluid",
              "alternatives": [
                "sp.mo.cetaphil_daily",
                "sp.mo.ole_strength"
              ]
            },
            "spf": {
              "default": "sp.spf.boj_relief",
              "alternatives": [
                "sp.spf.cerave_am",
                "sp.spf.lrp_uvmune"
              ]
            },
            "lip": {
              "default": "sp.lp.bondi_vanilla",
              "alternatives": [
                "sp.lp.hellosunday",
                "sp.lp.ultrasun"
              ]
            },
            "body": {
              "default": "sp.bd.cerave_lotion",
              "alternatives": [
                "sp.bd.eucerin_urea10"
              ]
            }
          }
        },
        "note": "Budget-tier first, then cheapest verified price. Actives (vitamin C, retinoid, exfoliant) are never bundle defaults; they unlock at skincare level 3 after the patch test."
      },
      "hair": {
        "default": "hair.preset.wolf_shag",
        "alternates": [
          "hair.preset.middle_part_flow",
          "hair.preset.long_layered"
        ]
      },
      "makeup": {
        "enabled": false,
        "goal": null,
        "level": null,
        "suggest_if_enabled": {
          "goal": "goal.makeup_natural",
          "level": 1
        }
      },
      "style": {
        "direction": "androgynous",
        "silhouette": {
          "table": "style.silhouettes",
          "key": "androgynous"
        },
        "palette": {
          "table": "style.palettes",
          "key": "neutral_mono"
        },
        "palette_alt": {
          "table": "style.palettes",
          "key": "bold_accent"
        },
        "outfits": [
          {
            "table": "style.outfit_formulas",
            "key": "f1"
          },
          {
            "table": "style.outfit_formulas",
            "key": "f2"
          },
          {
            "table": "style.outfit_formulas",
            "key": "f3"
          },
          {
            "table": "style.outfit_formulas",
            "key": "f14"
          },
          {
            "table": "style.outfit_formulas",
            "key": "f15"
          }
        ],
        "next_buy_order": [
          {
            "table": "style.next_buy_rules",
            "key": 1
          },
          {
            "table": "style.next_buy_rules",
            "key": 2
          },
          {
            "table": "style.next_buy_rules",
            "key": 3
          },
          {
            "table": "style.next_buy_rules",
            "key": 4
          },
          {
            "table": "style.next_buy_rules",
            "key": 5
          },
          {
            "table": "style.next_buy_rules",
            "key": 8
          },
          {
            "table": "style.next_buy_rules",
            "key": 9
          },
          {
            "table": "style.next_buy_rules",
            "key": 10
          }
        ]
      },
      "decor": {
        "optional": true,
        "style": {
          "table": "decor.styles",
          "key": "japandi"
        }
      }
    },
    {
      "id": "aes.custom",
      "title": "Custom",
      "summary": "Start empty and choose every area yourself.",
      "fills": null,
      "note": "Fills nothing: every area shows its full options and the user chooses."
    }
  ],
  "preset_id_changes": {
    "aes.soft_femboy": "aes.classic_femboy (content moved; aes.soft_femboy is now a new, softer bundle)",
    "aes.slim_twink": "aes.twink",
    "aes.lean_androgynous": "aes.androgynous_bisexual",
    "aes.dancer": "removed"
  },
  "rules": [
    "A bundle is an easy start that fills every area with defaults; nothing is hidden and every area keeps its full options.",
    "aes.custom fills nothing.",
    "Skin type always comes from q.skin_type."
  ]
}
```

## Overrides

```json
{
  "block": "overrides_schema",
  "id": "aesthetic.overrides",
  "record": {
    "area": "lifestyle|body|fitness_emphasis|sexual|body_hair|skincare|hair|makeup|style|decor",
    "field": "dot path inside the bundle area, e.g. 'default', 'level', 'palette', 'product_defaults_by_skin_type.oily.spf' or a body-hair area such as 'areas.legs.method'",
    "value": "any JSON value valid for that field",
    "set_at": "ISO datetime"
  },
  "rules": [
    "Effective config = bundle ∘ overrides, applied in set_at order; the bundle is never edited.",
    "One override per (area, field); setting it again replaces the value; 'reset' deletes the record.",
    "Switching aesthetic keeps overrides whose field exists in the new bundle and asks about the rest.",
    "Overrides must pass the same validation as the base (e.g. calorie floor, BMI ≥ 18.5, depilatory suitability)."
  ],
  "example": [
    {
      "area": "hair",
      "field": "default",
      "value": "hair.preset.soft_bob",
      "set_at": "2026-11-20T10:00:00"
    },
    {
      "area": "makeup",
      "field": "level",
      "value": 1,
      "set_at": "2026-11-20T10:05:00"
    },
    {
      "area": "lifestyle",
      "field": "voice.on",
      "value": false,
      "set_at": "2026-11-20T10:06:00"
    }
  ]
}
```
