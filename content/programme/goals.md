# Goal templates

Goals sit on top of programmes. Choosing a goal (1) enables the listed programmes, (2) pins `pulls_tasks` so the generator always includes them when their level is unlocked, and (3) tracks milestones. Milestone kinds: `log` (counts of logged tasks/days), `time` (days since goal start), `measure` (from the measurement/length log), `rule` (evaluated against inventory or other data), `computed` (display only). Goals never change phases; phases still advance only on each track's logged days.

```json
{
  "block": "programme",
  "id": "goals",
  "track": "all",
  "title": "Goal templates"
}
```

## Templates

```json
{
  "block": "table",
  "id": "goals.templates",
  "rows": [
    {
      "id": "goal.hair_shoulder",
      "title": "Shoulder-length hair",
      "track": "lifestyle",
      "programmes": [
        "haircare"
      ],
      "pulls_tasks": [
        "hair.l1.length_log",
        "hair.l3.trim",
        "hair.l3.awkward_style",
        "hair.l2.heat_protect",
        "hair.l2.tension_check"
      ],
      "inputs": [
        "current_cm",
        "target_cm (default: user measures crown-to-shoulder)"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Ear length",
          "kind": "measure",
          "rule": "length_cm >= 12"
        },
        {
          "id": "m2",
          "label": "Chin length",
          "kind": "measure",
          "rule": "length_cm >= 18"
        },
        {
          "id": "m3",
          "label": "Halfway",
          "kind": "measure",
          "rule": "length_cm >= current_cm + (target_cm-current_cm)/2"
        },
        {
          "id": "m4",
          "label": "Shoulder",
          "kind": "measure",
          "rule": "length_cm >= target_cm"
        },
        {
          "id": "eta",
          "label": "Projected date",
          "kind": "computed",
          "rule": "today + (target_cm - latest_cm)/1.25 months; recomputed from own logs after 3 measurements"
        }
      ],
      "complete_when": "length_cm >= target_cm",
      "note": "Growth estimate ~1.25 cm/month (Johns Hopkins, see haircare.md); individual rates vary. Ear/chin thresholds are approximate defaults."
    },
    {
      "id": "goal.waist_appearance",
      "title": "Slimmer waist appearance",
      "track": "fitness",
      "programmes": [
        "fitness",
        "nutrition",
        "posture-gait"
      ],
      "pulls_tasks": [
        "fit.l1.measure",
        "fit.l1.walk",
        "fit.l2.flow",
        "fit.l3.circuit",
        "pg.l1.wall_stand",
        "nut.l1.log"
      ],
      "inputs": [
        "start_waist_cm",
        "start_hip_cm"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "4 weeks of logged sessions",
          "kind": "log",
          "rule": "fitness logged days >= 20 within 28"
        },
        {
          "id": "m2",
          "label": "Waist-to-hip ratio improved",
          "kind": "measure",
          "rule": "waist/hip < start ratio - 0.02"
        },
        {
          "id": "m3",
          "label": "12-week review",
          "kind": "time",
          "rule": "day 84: compare measurements and photos"
        }
      ],
      "complete_when": "user marks complete",
      "note": "No spot reduction: change comes from overall fat loss (nutrition), glute/hip work and posture. Ratio step is an app default."
    },
    {
      "id": "goal.capsule",
      "title": "Capsule wardrobe",
      "track": "lifestyle",
      "programmes": [
        "style"
      ],
      "pulls_tasks": [
        "style.l1.inventory",
        "style.l1.edit",
        "style.l2.palette",
        "style.l2.next_buy",
        "style.l3.outfit"
      ],
      "inputs": [
        "style_direction",
        "budget"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Inventory done",
          "kind": "log",
          "rule": "style.l1.inventory complete"
        },
        {
          "id": "m2",
          "label": "Edit done",
          "kind": "log",
          "rule": "style.l1.edit complete"
        },
        {
          "id": "m3",
          "label": "Palette chosen",
          "kind": "log",
          "rule": "style.l2.palette complete"
        },
        {
          "id": "m4",
          "label": "Core gaps filled",
          "kind": "rule",
          "rule": "next_buy rules 1-5 all satisfied"
        },
        {
          "id": "m5",
          "label": "10 formula outfits possible",
          "kind": "rule",
          "rule": "generator can build >= 10 distinct outfits from inventory"
        }
      ],
      "complete_when": "m5 reached"
    },
    {
      "id": "goal.skincare_consistent",
      "title": "Consistent skincare routine",
      "track": "lifestyle",
      "programmes": [
        "skincare"
      ],
      "pulls_tasks": [
        "skin.l1.cleanse_am",
        "skin.l1.cleanse_pm",
        "skin.l1.moisturise",
        "skin.l1.spf"
      ],
      "inputs": [],
      "milestones": [
        {
          "id": "m1",
          "label": "7 days",
          "kind": "log",
          "rule": "7 consecutive days all L1 tasks done"
        },
        {
          "id": "m2",
          "label": "30 days",
          "kind": "log",
          "rule": "30 logged days within 35"
        },
        {
          "id": "m3",
          "label": "First active",
          "kind": "log",
          "rule": "patch test passed + 30 days on one active"
        },
        {
          "id": "m4",
          "label": "90 days",
          "kind": "log",
          "rule": "90 logged days within 105"
        }
      ],
      "complete_when": "m4 reached"
    },
    {
      "id": "goal.voice_softer",
      "title": "Softer speaking voice",
      "track": "lifestyle",
      "programmes": [
        "voice"
      ],
      "pulls_tasks": [
        "voice.l1.breath",
        "voice.l1.warmup",
        "voice.l2.resonance_hum",
        "voice.l3.pitch_glides",
        "voice.l4.intonation",
        "voice.l5.monthly_compare"
      ],
      "inputs": [
        "baseline recording"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Baseline recorded",
          "kind": "log",
          "rule": "voice.l1.baseline complete"
        },
        {
          "id": "m2",
          "label": "30 drill days, no strain logged",
          "kind": "log",
          "rule": "30 logged days and 0 stop-rule events in last 14"
        },
        {
          "id": "m3",
          "label": "Monthly compare x3",
          "kind": "log",
          "rule": "3 monthly recordings"
        },
        {
          "id": "m4",
          "label": "Daily-use week",
          "kind": "log",
          "rule": "voice used in conversation 5 of 7 days"
        }
      ],
      "complete_when": "user marks complete",
      "note": "Self-practice only; an SLP is the gold standard."
    },
    {
      "id": "goal.room_redo",
      "title": "Redone room",
      "track": "lifestyle",
      "programmes": [
        "decor"
      ],
      "pulls_tasks": [
        "decor.l1.declutter",
        "decor.l1.choose",
        "decor.l2.lighting",
        "decor.l2.textiles",
        "decor.l3.project"
      ],
      "inputs": [
        "decor_style",
        "budget"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Before photo + style chosen",
          "kind": "log",
          "rule": "decor.l1.choose complete"
        },
        {
          "id": "m2",
          "label": "Decluttered",
          "kind": "log",
          "rule": "declutter done in all zones"
        },
        {
          "id": "m3",
          "label": "Lighting + textiles",
          "kind": "log",
          "rule": "both complete"
        },
        {
          "id": "m4",
          "label": "2 projects done",
          "kind": "log",
          "rule": "2 decor.projects complete"
        },
        {
          "id": "m5",
          "label": "After photo",
          "kind": "log",
          "rule": "decor.l4.review complete"
        }
      ],
      "complete_when": "m5 reached"
    },
    {
      "id": "goal.smooth_maintenance",
      "title": "Body-hair routine on schedule",
      "track": "lifestyle",
      "programmes": [
        "body-hair"
      ],
      "pulls_tasks": [
        "bh.l1.shave",
        "bh.l1.aftercare",
        "bh.l2.exfoliate",
        "bh.l2.ingrown_check"
      ],
      "inputs": [
        "areas + methods"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "One full cycle",
          "kind": "log",
          "rule": "every area treated once on schedule"
        },
        {
          "id": "m2",
          "label": "4 cycles, few bumps",
          "kind": "log",
          "rule": "4 cycles and ingrown_check not 'many' twice in a row"
        }
      ],
      "complete_when": "m2 reached"
    },
    {
      "id": "goal.posture_walk",
      "title": "Posture and walk",
      "track": "lifestyle",
      "programmes": [
        "posture-gait"
      ],
      "pulls_tasks": [
        "pg.l1.wall_stand",
        "pg.l1.shoulder_squeeze",
        "pg.l3.line_walk",
        "pg.l3.arm_swing",
        "pg.l4.real_walk"
      ],
      "inputs": [
        "baseline video"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Baseline video",
          "kind": "log",
          "rule": "first pg.l3.mirror_review"
        },
        {
          "id": "m2",
          "label": "21 drill days",
          "kind": "log",
          "rule": "21 logged days within 28"
        },
        {
          "id": "m3",
          "label": "Outdoor practice x10",
          "kind": "log",
          "rule": "10 pg.l4.real_walk"
        }
      ],
      "complete_when": "m3 reached"
    },
    {
      "id": "goal.pelvic_floor",
      "title": "Pelvic floor routine",
      "track": "sexual",
      "programmes": [
        "sexual-wellness"
      ],
      "pulls_tasks": [
        "sw.l1.pf_long",
        "sw.l1.pf_quick",
        "sw.l1.reverse",
        "sw.l2.pf_positions"
      ],
      "inputs": [],
      "milestones": [
        {
          "id": "m1",
          "label": "3 weeks (coordination)",
          "kind": "time",
          "rule": "21 days with >= 1 set logged"
        },
        {
          "id": "m2",
          "label": "10 s x 10 reached pain-free",
          "kind": "log",
          "rule": "dose level 4 logged 7 days with comfort >= 4"
        },
        {
          "id": "m3",
          "label": "4-6 months (strength)",
          "kind": "time",
          "rule": "day 120-180 review"
        }
      ],
      "complete_when": "m3 reached",
      "note": "Time frames from NHS pelvic health guidance."
    },
    {
      "id": "goal.active_150",
      "title": "150 minutes a week",
      "track": "fitness",
      "programmes": [
        "fitness"
      ],
      "pulls_tasks": [
        "fit.l1.walk",
        "fit.l2.walk",
        "fit.l3.cardio"
      ],
      "inputs": [],
      "milestones": [
        {
          "id": "m1",
          "label": "75 min week",
          "kind": "log",
          "rule": "weekly moderate minutes >= 75"
        },
        {
          "id": "m2",
          "label": "150 min week",
          "kind": "log",
          "rule": ">= 150"
        },
        {
          "id": "m3",
          "label": "4 weeks at 150",
          "kind": "log",
          "rule": "4 consecutive weeks >= 150"
        }
      ],
      "complete_when": "m3 reached",
      "note": "WHO adult recommendation: 150–300 min/week moderate."
    }
  ]
}
```

## Sources

Facts used here are sourced in haircare.md (growth rate), fitness.md (WHO 150 min; no spot reduction) and sexual-wellness.md (NHS pelvic floor time frames).

```json
{
  "block": "sources",
  "sources": []
}
```
