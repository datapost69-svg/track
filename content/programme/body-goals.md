# Body goal presets

Presets the user can pick on top of goals.md. Every numeric target is an app default the user can edit, unless `target_basis` names a source. Safety rules carried in the data: BMI bands never below 18.5; every preset references the user-set calorie floor (`q.cal_floor`) and never suggests going below it; no spot-reduction claims (glute/hip change = muscle building; waist change = overall fat loss plus posture/core); BMI cannot tell muscle from fat (NHS), so waist-to-height is shown alongside.

```json
{
  "block": "programme",
  "id": "body-goals",
  "track": "fitness",
  "title": "Body goals"
}
```

## Look presets

```json
{
  "block": "presets",
  "kind": "body_look",
  "presets": [
    {
      "id": "body.slim_twink",
      "title": "Twink (slim)",
      "description": "Lean, light frame, low upper-body bulk.",
      "metrics": [
        {
          "id": "weight",
          "label": "Body weight",
          "unit": "kg",
          "how_to_measure": "Same scale, morning, after toilet, weekly average.",
          "target_default": {
            "bmi_band": [
              18.5,
              24.9
            ],
            "note": "band converted to kg from user height"
          },
          "target_basis": "NHS BMI healthy range 18.5–24.9",
          "user_adjustable": true
        },
        {
          "id": "waist_to_height",
          "label": "Waist-to-height ratio",
          "unit": "ratio",
          "how_to_measure": "Waist at the midpoint between lowest rib and top of hip, breathing out, divided by height.",
          "target_default": {
            "max": 0.5
          },
          "target_basis": "NHS: waist less than half your height",
          "user_adjustable": true
        },
        {
          "id": "waist_circ",
          "label": "Waist circumference",
          "unit": "cm",
          "how_to_measure": "As waist_to_height.",
          "target_default": {
            "direction": "decrease_or_hold",
            "note": "overall fat loss, not spot reduction"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "shoulder_to_hip",
          "label": "Shoulder-to-hip width ratio",
          "unit": "ratio",
          "how_to_measure": "Photo front-on, same distance; or tape at widest shoulders vs hips.",
          "target_default": {
            "direction": "hold_or_decrease",
            "note": "no upper-body bulking; frame is mostly skeletal"
          },
          "target_basis": "app default",
          "user_adjustable": true
        }
      ],
      "bmi_constraint": {
        "metric": "bmi",
        "min": 18.5,
        "note": "Default bands never go below 18.5 (NHS/WHO underweight threshold). Lower overweight cut-offs (23) apply to some ethnic groups per NHS; shown as information, not as a lower target."
      },
      "calorie_floor": {
        "respects": "q.cal_floor",
        "rule": "Any calorie target derived from this preset is clamped to the user-set floor; the app never suggests intake below it. If q.eating_disorder is yes, weight/BMI/waist numbers and calorie targets are hidden for this preset."
      },
      "fitness_emphasis": {
        "cardio": 0.35,
        "mobility": 0.25,
        "lower_body": 0.2,
        "core": 0.15,
        "upper_light": 0.05,
        "maps_to": "fitness.md blocks",
        "sum": 1.0
      },
      "nutrition": {
        "energy": "maintenance or small deficit, never below q.cal_floor",
        "protein": "regular protein at each meal (meals.md)",
        "note": "no fasting or meal-skipping defaults"
      },
      "timelines": [
        {
          "text": "0.5–1 kg per week if losing weight",
          "basis": "NHS"
        },
        {
          "text": "Review every 8 weeks; visible change usually takes months",
          "basis": "app default"
        }
      ],
      "links_tasks": [
        "fit.l1.walk",
        "fit.l2.walk",
        "fit.l3.cardio",
        "fit.l1.mobility",
        "fit.l3.circuit",
        "nut.l1.log",
        "nut.l3.weekly_check",
        "pg.l1.wall_stand",
        "sw.l1.pf_long",
        "sw.l1.pf_quick",
        "sw.l1.reverse",
        "sw.l3.rest_day"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Baseline measurements logged",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "Waist-to-height below 0.5 (if not already)",
          "kind": "metric"
        },
        {
          "id": "m3",
          "label": "8 weeks of 3+ cardio sessions/week",
          "kind": "streak"
        }
      ],
      "targets_are": "app defaults unless target_basis names a source; user can edit all",
      "suggested_bodyhair_preset": {
        "id": "bhm.smooth_all_over",
        "note": "suggested default only; user can change or ignore (body-hair-maintenance.md)"
      }
    },
    {
      "id": "body.classic_femboy",
      "title": "Classic femboy",
      "description": "Rounder glutes and hips through muscle, narrower-looking waist via overall fat loss, posture and core; leg-forward.",
      "metrics": [
        {
          "id": "hip_circ",
          "label": "Hip/glute circumference",
          "unit": "cm",
          "how_to_measure": "Widest point, feet together, tape level.",
          "target_default": {
            "direction": "increase",
            "note": "muscle gain; trend only"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "waist_to_hip",
          "label": "Waist-to-hip ratio",
          "unit": "ratio",
          "how_to_measure": "Waist as above / widest point of hips and glutes.",
          "target_default": {
            "direction": "decrease",
            "note": "no fixed number; trend only"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "waist_circ",
          "label": "Waist circumference",
          "unit": "cm",
          "how_to_measure": "As waist_to_height.",
          "target_default": {
            "direction": "decrease_or_hold",
            "note": "overall fat loss, not spot reduction"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "waist_to_height",
          "label": "Waist-to-height ratio",
          "unit": "ratio",
          "how_to_measure": "Waist at the midpoint between lowest rib and top of hip, breathing out, divided by height.",
          "target_default": {
            "max": 0.5
          },
          "target_basis": "NHS: waist less than half your height",
          "user_adjustable": true
        },
        {
          "id": "glute_bridge_reps",
          "label": "Single-leg glute bridge reps",
          "unit": "reps",
          "how_to_measure": "Each side, controlled, to fatigue.",
          "target_default": {
            "direction": "increase"
          },
          "target_basis": "app default",
          "user_adjustable": true
        }
      ],
      "bmi_constraint": {
        "metric": "bmi",
        "min": 18.5,
        "note": "Default bands never go below 18.5 (NHS/WHO underweight threshold). Lower overweight cut-offs (23) apply to some ethnic groups per NHS; shown as information, not as a lower target."
      },
      "calorie_floor": {
        "respects": "q.cal_floor",
        "rule": "Any calorie target derived from this preset is clamped to the user-set floor; the app never suggests intake below it. If q.eating_disorder is yes, weight/BMI/waist numbers and calorie targets are hidden for this preset."
      },
      "fitness_emphasis": {
        "lower_body": 0.4,
        "core": 0.2,
        "mobility": 0.2,
        "cardio": 0.15,
        "upper_light": 0.05,
        "maps_to": "fitness.md blocks",
        "sum": 1.0
      },
      "nutrition": {
        "energy": "maintenance while building glutes; small deficit only if waist-to-height is above 0.5; never below q.cal_floor",
        "protein": "protein at each meal to support muscle"
      },
      "timelines": [
        {
          "text": "Review every 8 weeks; visible change usually takes months",
          "basis": "app default"
        },
        {
          "text": "0.5–1 kg per week if losing weight",
          "basis": "NHS"
        },
        {
          "text": "2–3 weeks to notice better control; 4–6 months for strength",
          "basis": "NHS Dynamic Health"
        }
      ],
      "links_tasks": [
        "fit.l3.circuit",
        "fit.l4.integrated",
        "pg.l2.glute_bridge",
        "pg.l2.hip_flexor",
        "fit.l2.stretch",
        "nut.l1.eat_plan",
        "nut.l3.weekly_check",
        "sw.l2.pf_positions",
        "sw.l2.functional",
        "sw.l1.pf_long",
        "sw.l1.pf_quick",
        "sw.l1.reverse",
        "sw.l3.rest_day"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Hip and waist baseline",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "Single-leg bridge +5 reps each side",
          "kind": "metric"
        },
        {
          "id": "m3",
          "label": "Hip measurement up 2 cm (app default)",
          "kind": "metric"
        },
        {
          "id": "m4",
          "label": "12 weeks lower-body twice a week",
          "kind": "streak"
        }
      ],
      "targets_are": "app defaults unless target_basis names a source; user can edit all",
      "notes": "Glute/hip shape = muscle building. Waist = overall fat loss plus posture/core; no spot reduction (PubMed 21804427).",
      "suggested_bodyhair_preset": {
        "id": "bhm.smooth_all_over",
        "note": "suggested default only; user can change or ignore (body-hair-maintenance.md)"
      }
    },
    {
      "id": "body.soft_femboy",
      "title": "Soft femboy",
      "description": "Soft, relaxed shape: no leanness push; mobility, light lower-body strength and posture.",
      "metrics": [
        {
          "id": "waist_to_height",
          "label": "Waist-to-height ratio",
          "unit": "ratio",
          "how_to_measure": "Waist at the midpoint between lowest rib and top of hip, breathing out, divided by height.",
          "target_default": {
            "max": 0.5
          },
          "target_basis": "NHS: waist less than half your height",
          "user_adjustable": true
        },
        {
          "id": "hip_circ",
          "label": "Hip/glute circumference",
          "unit": "cm",
          "how_to_measure": "Widest point, feet together, tape level.",
          "target_default": {
            "direction": "increase",
            "note": "muscle gain; trend only"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "sit_reach",
          "label": "Sit-and-reach",
          "unit": "cm",
          "how_to_measure": "Legs straight, reach toes; record past/short of toes.",
          "target_default": {
            "direction": "increase"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "posture_wall",
          "label": "Wall test gap",
          "unit": "pass/fail",
          "how_to_measure": "Heels, glutes, shoulders, head on wall; note what can't touch comfortably.",
          "target_default": {
            "value": "all four touch without strain"
          },
          "target_basis": "app default",
          "user_adjustable": true
        }
      ],
      "bmi_constraint": {
        "metric": "bmi",
        "min": 18.5,
        "note": "Default bands never go below 18.5 (NHS/WHO underweight threshold). Lower overweight cut-offs (23) apply to some ethnic groups per NHS; shown as information, not as a lower target."
      },
      "calorie_floor": {
        "respects": "q.cal_floor",
        "rule": "Any calorie target derived from this preset is clamped to the user-set floor; the app never suggests intake below it. If q.eating_disorder is yes, weight/BMI/waist numbers and calorie targets are hidden for this preset."
      },
      "fitness_emphasis": {
        "mobility": 0.35,
        "lower_body": 0.3,
        "cardio": 0.2,
        "core": 0.15,
        "maps_to": "fitness.md blocks",
        "sum": 1.0
      },
      "nutrition": {
        "energy": "maintenance; no deficit by default; never below q.cal_floor",
        "protein": "regular protein at each meal"
      },
      "timelines": [
        {
          "text": "Review every 4 weeks",
          "basis": "app default"
        },
        {
          "text": "Review every 8 weeks; visible change usually takes months",
          "basis": "app default"
        },
        {
          "text": "2–3 weeks to notice better control; 4–6 months for strength",
          "basis": "NHS Dynamic Health"
        }
      ],
      "links_tasks": [
        "fit.l1.mobility",
        "fit.l2.flow",
        "fit.l2.stretch",
        "fit.l1.walk",
        "pg.l2.glute_bridge",
        "pg.l1.wall_stand",
        "nut.l1.eat_plan",
        "sw.l2.pf_positions",
        "sw.l1.pf_long",
        "sw.l1.pf_quick",
        "sw.l1.reverse",
        "sw.l3.rest_day"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Baseline measurements logged",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "Sit-and-reach +5 cm (app default)",
          "kind": "metric"
        },
        {
          "id": "m3",
          "label": "8 weeks of mobility 3x/week",
          "kind": "streak"
        }
      ],
      "targets_are": "app defaults unless target_basis names a source; user can edit all",
      "suggested_bodyhair_preset": {
        "id": "bhm.except_pubic",
        "note": "suggested default only; user can change or ignore (body-hair-maintenance.md)"
      }
    },
    {
      "id": "body.lean_androgynous",
      "title": "Lean androgynous",
      "description": "Balanced, lean, not muscular-looking.",
      "metrics": [
        {
          "id": "weight",
          "label": "Body weight",
          "unit": "kg",
          "how_to_measure": "Same scale, morning, after toilet, weekly average.",
          "target_default": {
            "bmi_band": [
              18.5,
              24.9
            ],
            "note": "band converted to kg from user height"
          },
          "target_basis": "NHS BMI healthy range 18.5–24.9",
          "user_adjustable": true
        },
        {
          "id": "waist_to_height",
          "label": "Waist-to-height ratio",
          "unit": "ratio",
          "how_to_measure": "Waist at the midpoint between lowest rib and top of hip, breathing out, divided by height.",
          "target_default": {
            "max": 0.5
          },
          "target_basis": "NHS: waist less than half your height",
          "user_adjustable": true
        },
        {
          "id": "shoulder_to_hip",
          "label": "Shoulder-to-hip width ratio",
          "unit": "ratio",
          "how_to_measure": "Photo front-on, same distance; or tape at widest shoulders vs hips.",
          "target_default": {
            "direction": "hold_or_decrease",
            "note": "no upper-body bulking; frame is mostly skeletal"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "sit_reach",
          "label": "Sit-and-reach",
          "unit": "cm",
          "how_to_measure": "Legs straight, reach toes; record past/short of toes.",
          "target_default": {
            "direction": "increase"
          },
          "target_basis": "app default",
          "user_adjustable": true
        }
      ],
      "bmi_constraint": {
        "metric": "bmi",
        "min": 18.5,
        "note": "Default bands never go below 18.5 (NHS/WHO underweight threshold). Lower overweight cut-offs (23) apply to some ethnic groups per NHS; shown as information, not as a lower target."
      },
      "calorie_floor": {
        "respects": "q.cal_floor",
        "rule": "Any calorie target derived from this preset is clamped to the user-set floor; the app never suggests intake below it. If q.eating_disorder is yes, weight/BMI/waist numbers and calorie targets are hidden for this preset."
      },
      "fitness_emphasis": {
        "cardio": 0.3,
        "lower_body": 0.25,
        "mobility": 0.2,
        "core": 0.15,
        "upper_light": 0.1,
        "maps_to": "fitness.md blocks",
        "sum": 1.0
      },
      "nutrition": {
        "energy": "maintenance; small deficit only if waist-to-height above 0.5; never below q.cal_floor",
        "protein": "regular protein"
      },
      "timelines": [
        {
          "text": "0.5–1 kg per week if losing weight",
          "basis": "NHS"
        },
        {
          "text": "Review every 8 weeks; visible change usually takes months",
          "basis": "app default"
        }
      ],
      "links_tasks": [
        "fit.l2.flow",
        "fit.l3.circuit",
        "fit.l3.cardio",
        "fit.l3.upper_light",
        "pg.l3.line_walk",
        "nut.l1.log",
        "sw.l1.pf_long",
        "sw.l1.pf_quick",
        "sw.l1.reverse",
        "sw.l3.rest_day"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Baseline",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "8 weeks of 150 min/week moderate activity",
          "kind": "streak"
        }
      ],
      "targets_are": "app defaults unless target_basis names a source; user can edit all",
      "suggested_bodyhair_preset": {
        "id": "bhm.light_hair",
        "note": "suggested default only; user can change or ignore (body-hair-maintenance.md)"
      }
    }
  ]
}
```

## Goal presets

```json
{
  "block": "presets",
  "kind": "body_goal",
  "presets": [
    {
      "id": "body.goal.slimmer_waist",
      "title": "Slimmer waist",
      "description": "Overall fat loss plus posture/core; no spot reduction.",
      "metrics": [
        {
          "id": "waist_circ",
          "label": "Waist circumference",
          "unit": "cm",
          "how_to_measure": "As waist_to_height.",
          "target_default": {
            "direction": "decrease_or_hold",
            "note": "overall fat loss, not spot reduction"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "waist_to_height",
          "label": "Waist-to-height ratio",
          "unit": "ratio",
          "how_to_measure": "Waist at the midpoint between lowest rib and top of hip, breathing out, divided by height.",
          "target_default": {
            "max": 0.5
          },
          "target_basis": "NHS: waist less than half your height",
          "user_adjustable": true
        }
      ],
      "bmi_constraint": {
        "metric": "bmi",
        "min": 18.5,
        "note": "Default bands never go below 18.5 (NHS/WHO underweight threshold). Lower overweight cut-offs (23) apply to some ethnic groups per NHS; shown as information, not as a lower target."
      },
      "calorie_floor": {
        "respects": "q.cal_floor",
        "rule": "Any calorie target derived from this preset is clamped to the user-set floor; the app never suggests intake below it. If q.eating_disorder is yes, weight/BMI/waist numbers and calorie targets are hidden for this preset."
      },
      "fitness_emphasis": {
        "cardio": 0.4,
        "core": 0.25,
        "lower_body": 0.2,
        "mobility": 0.15,
        "maps_to": "fitness.md blocks",
        "sum": 1.0
      },
      "nutrition": {
        "energy": "small deficit only while waist-to-height is above 0.5 and BMI above 18.5; never below q.cal_floor"
      },
      "timelines": [
        {
          "text": "0.5–1 kg per week if losing weight",
          "basis": "NHS"
        }
      ],
      "links_tasks": [
        "fit.l3.cardio",
        "fit.l2.walk",
        "fit.l3.circuit",
        "pg.l1.wall_stand",
        "nut.l1.log",
        "nut.l3.weekly_check",
        "sw.l1.pf_long"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Waist baseline",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "Waist-to-height below 0.5",
          "kind": "metric"
        }
      ],
      "targets_are": "app defaults unless target_basis names a source; user can edit all",
      "notes": "Links goal.waist_appearance in goals.md."
    },
    {
      "id": "body.goal.rounder_glutes",
      "title": "Rounder glutes",
      "description": "Glute muscle building.",
      "metrics": [
        {
          "id": "hip_circ",
          "label": "Hip/glute circumference",
          "unit": "cm",
          "how_to_measure": "Widest point, feet together, tape level.",
          "target_default": {
            "direction": "increase",
            "note": "muscle gain; trend only"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "glute_bridge_reps",
          "label": "Single-leg glute bridge reps",
          "unit": "reps",
          "how_to_measure": "Each side, controlled, to fatigue.",
          "target_default": {
            "direction": "increase"
          },
          "target_basis": "app default",
          "user_adjustable": true
        }
      ],
      "bmi_constraint": {
        "metric": "bmi",
        "min": 18.5,
        "note": "Default bands never go below 18.5 (NHS/WHO underweight threshold). Lower overweight cut-offs (23) apply to some ethnic groups per NHS; shown as information, not as a lower target."
      },
      "calorie_floor": {
        "respects": "q.cal_floor",
        "rule": "Any calorie target derived from this preset is clamped to the user-set floor; the app never suggests intake below it. If q.eating_disorder is yes, weight/BMI/waist numbers and calorie targets are hidden for this preset."
      },
      "fitness_emphasis": {
        "lower_body": 0.6,
        "core": 0.15,
        "mobility": 0.15,
        "cardio": 0.1,
        "maps_to": "fitness.md blocks",
        "sum": 1.0
      },
      "nutrition": {
        "energy": "maintenance or small surplus; protein each meal"
      },
      "timelines": [
        {
          "text": "Review every 8 weeks; visible change usually takes months",
          "basis": "app default"
        }
      ],
      "links_tasks": [
        "pg.l2.glute_bridge",
        "fit.l3.circuit",
        "fit.l4.integrated",
        "fit.l4.rest",
        "nut.l1.eat_plan",
        "sw.l2.functional"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Hip baseline",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "Bridge reps +5",
          "kind": "metric"
        },
        {
          "id": "m3",
          "label": "Hip +2 cm (app default)",
          "kind": "metric"
        }
      ],
      "targets_are": "app defaults unless target_basis names a source; user can edit all"
    },
    {
      "id": "body.goal.lean_legs",
      "title": "Lean legs",
      "description": "Leg strength and endurance with overall leanness.",
      "metrics": [
        {
          "id": "thigh_circ",
          "label": "Mid-thigh circumference",
          "unit": "cm",
          "how_to_measure": "Halfway hip-knee, standing relaxed.",
          "target_default": {
            "direction": "trend"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "waist_to_height",
          "label": "Waist-to-height ratio",
          "unit": "ratio",
          "how_to_measure": "Waist at the midpoint between lowest rib and top of hip, breathing out, divided by height.",
          "target_default": {
            "max": 0.5
          },
          "target_basis": "NHS: waist less than half your height",
          "user_adjustable": true
        }
      ],
      "bmi_constraint": {
        "metric": "bmi",
        "min": 18.5,
        "note": "Default bands never go below 18.5 (NHS/WHO underweight threshold). Lower overweight cut-offs (23) apply to some ethnic groups per NHS; shown as information, not as a lower target."
      },
      "calorie_floor": {
        "respects": "q.cal_floor",
        "rule": "Any calorie target derived from this preset is clamped to the user-set floor; the app never suggests intake below it. If q.eating_disorder is yes, weight/BMI/waist numbers and calorie targets are hidden for this preset."
      },
      "fitness_emphasis": {
        "cardio": 0.4,
        "lower_body": 0.35,
        "mobility": 0.25,
        "maps_to": "fitness.md blocks",
        "sum": 1.0
      },
      "nutrition": {
        "energy": "maintenance or small deficit; never below q.cal_floor"
      },
      "timelines": [
        {
          "text": "0.5–1 kg per week if losing weight",
          "basis": "NHS"
        },
        {
          "text": "Review every 8 weeks; visible change usually takes months",
          "basis": "app default"
        }
      ],
      "links_tasks": [
        "fit.l2.walk",
        "fit.l3.cardio",
        "fit.l3.circuit",
        "fit.l2.stretch",
        "sw.l1.pf_quick"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Thigh baseline",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "8 weeks cardio 3x/week",
          "kind": "streak"
        }
      ],
      "targets_are": "app defaults unless target_basis names a source; user can edit all",
      "notes": "Thigh measurement can rise with muscle; track with photos."
    },
    {
      "id": "body.goal.softer_upper",
      "title": "Softer shoulders/arms",
      "description": "Avoid upper-body hypertrophy; light toning and mobility.",
      "metrics": [
        {
          "id": "shoulder_to_hip",
          "label": "Shoulder-to-hip width ratio",
          "unit": "ratio",
          "how_to_measure": "Photo front-on, same distance; or tape at widest shoulders vs hips.",
          "target_default": {
            "direction": "hold_or_decrease",
            "note": "no upper-body bulking; frame is mostly skeletal"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "arm_circ",
          "label": "Upper-arm circumference",
          "unit": "cm",
          "how_to_measure": "Mid upper arm, relaxed.",
          "target_default": {
            "direction": "hold"
          },
          "target_basis": "app default",
          "user_adjustable": true
        }
      ],
      "bmi_constraint": {
        "metric": "bmi",
        "min": 18.5,
        "note": "Default bands never go below 18.5 (NHS/WHO underweight threshold). Lower overweight cut-offs (23) apply to some ethnic groups per NHS; shown as information, not as a lower target."
      },
      "calorie_floor": {
        "respects": "q.cal_floor",
        "rule": "Any calorie target derived from this preset is clamped to the user-set floor; the app never suggests intake below it. If q.eating_disorder is yes, weight/BMI/waist numbers and calorie targets are hidden for this preset."
      },
      "fitness_emphasis": {
        "mobility": 0.35,
        "cardio": 0.3,
        "lower_body": 0.2,
        "upper_light": 0.15,
        "maps_to": "fitness.md blocks",
        "sum": 1.0
      },
      "nutrition": {
        "energy": "maintenance"
      },
      "timelines": [
        {
          "text": "Review every 8 weeks; visible change usually takes months",
          "basis": "app default"
        }
      ],
      "links_tasks": [
        "fit.l3.upper_light",
        "fit.l1.mobility",
        "fit.l2.flow",
        "pg.l1.wall_stand",
        "sw.l3.rest_day"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Shoulder/arm baseline",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "8 weeks with upper body kept light",
          "kind": "streak"
        }
      ],
      "targets_are": "app defaults unless target_basis names a source; user can edit all",
      "notes": "Shoulder width is mostly skeletal; app shows that rather than promising change."
    },
    {
      "id": "body.goal.splits",
      "title": "Flexibility / splits",
      "description": "Progressive flexibility.",
      "metrics": [
        {
          "id": "split_cm",
          "label": "Front/side split distance to floor",
          "unit": "cm",
          "how_to_measure": "Hips square, hands on blocks; measure crotch-to-floor.",
          "target_default": {
            "direction": "decrease"
          },
          "target_basis": "app default",
          "user_adjustable": true
        },
        {
          "id": "sit_reach",
          "label": "Sit-and-reach",
          "unit": "cm",
          "how_to_measure": "Legs straight, reach toes; record past/short of toes.",
          "target_default": {
            "direction": "increase"
          },
          "target_basis": "app default",
          "user_adjustable": true
        }
      ],
      "bmi_constraint": {
        "metric": "bmi",
        "min": 18.5,
        "note": "Default bands never go below 18.5 (NHS/WHO underweight threshold). Lower overweight cut-offs (23) apply to some ethnic groups per NHS; shown as information, not as a lower target."
      },
      "calorie_floor": {
        "respects": "q.cal_floor",
        "rule": "Any calorie target derived from this preset is clamped to the user-set floor; the app never suggests intake below it. If q.eating_disorder is yes, weight/BMI/waist numbers and calorie targets are hidden for this preset."
      },
      "fitness_emphasis": {
        "mobility": 0.7,
        "core": 0.15,
        "lower_body": 0.15,
        "maps_to": "fitness.md blocks",
        "sum": 1.0
      },
      "nutrition": {
        "energy": "maintenance"
      },
      "timelines": [
        {
          "text": "Review every 4 weeks",
          "basis": "app default"
        }
      ],
      "links_tasks": [
        "fit.l2.stretch",
        "fit.l1.mobility",
        "pg.l2.hip_flexor",
        "fit.l4.dance_pilates",
        "sw.l1.reverse"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Baseline",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "5 cm closer (app default)",
          "kind": "metric"
        }
      ],
      "targets_are": "app defaults unless target_basis names a source; user can edit all",
      "notes": "Stop at pain, not stretch discomfort; see a professional for joint pain."
    },
    {
      "id": "body.goal.posture",
      "title": "Posture",
      "description": "Upright, relaxed alignment.",
      "metrics": [
        {
          "id": "posture_wall",
          "label": "Wall test gap",
          "unit": "pass/fail",
          "how_to_measure": "Heels, glutes, shoulders, head on wall; note what can't touch comfortably.",
          "target_default": {
            "value": "all four touch without strain"
          },
          "target_basis": "app default",
          "user_adjustable": true
        }
      ],
      "bmi_constraint": {
        "metric": "bmi",
        "min": 18.5,
        "note": "Default bands never go below 18.5 (NHS/WHO underweight threshold). Lower overweight cut-offs (23) apply to some ethnic groups per NHS; shown as information, not as a lower target."
      },
      "calorie_floor": {
        "respects": "q.cal_floor",
        "rule": "Any calorie target derived from this preset is clamped to the user-set floor; the app never suggests intake below it. If q.eating_disorder is yes, weight/BMI/waist numbers and calorie targets are hidden for this preset."
      },
      "fitness_emphasis": {
        "mobility": 0.4,
        "core": 0.4,
        "lower_body": 0.2,
        "maps_to": "fitness.md blocks",
        "sum": 1.0
      },
      "nutrition": {
        "energy": "no change"
      },
      "timelines": [
        {
          "text": "Review every 4 weeks",
          "basis": "app default"
        }
      ],
      "links_tasks": [
        "pg.l1.wall_stand",
        "pg.l2.hip_flexor",
        "pg.l2.glute_bridge",
        "pg.l3.line_walk",
        "pg.l4.real_walk",
        "sw.l1.pf_long"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Wall test baseline",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "Wall test pass",
          "kind": "metric"
        }
      ],
      "targets_are": "app defaults unless target_basis names a source; user can edit all",
      "notes": "Links goal.posture_walk."
    },
    {
      "id": "body.goal.lean_weight",
      "title": "Overall lean weight",
      "description": "Weight within a healthy BMI band, set by the user.",
      "metrics": [
        {
          "id": "weight",
          "label": "Body weight",
          "unit": "kg",
          "how_to_measure": "Same scale, morning, after toilet, weekly average.",
          "target_default": {
            "bmi_band": [
              18.5,
              24.9
            ],
            "note": "band converted to kg from user height"
          },
          "target_basis": "NHS BMI healthy range 18.5–24.9",
          "user_adjustable": true
        },
        {
          "id": "waist_to_height",
          "label": "Waist-to-height ratio",
          "unit": "ratio",
          "how_to_measure": "Waist at the midpoint between lowest rib and top of hip, breathing out, divided by height.",
          "target_default": {
            "max": 0.5
          },
          "target_basis": "NHS: waist less than half your height",
          "user_adjustable": true
        }
      ],
      "bmi_constraint": {
        "metric": "bmi",
        "min": 18.5,
        "note": "Default bands never go below 18.5 (NHS/WHO underweight threshold). Lower overweight cut-offs (23) apply to some ethnic groups per NHS; shown as information, not as a lower target."
      },
      "calorie_floor": {
        "respects": "q.cal_floor",
        "rule": "Any calorie target derived from this preset is clamped to the user-set floor; the app never suggests intake below it. If q.eating_disorder is yes, weight/BMI/waist numbers and calorie targets are hidden for this preset."
      },
      "fitness_emphasis": {
        "cardio": 0.4,
        "lower_body": 0.25,
        "core": 0.15,
        "mobility": 0.2,
        "maps_to": "fitness.md blocks",
        "sum": 1.0
      },
      "nutrition": {
        "energy": "deficit only while BMI above user's target band (min 18.5); never below q.cal_floor"
      },
      "timelines": [
        {
          "text": "0.5–1 kg per week if losing weight",
          "basis": "NHS"
        }
      ],
      "links_tasks": [
        "fit.l1.walk",
        "fit.l3.cardio",
        "nut.l1.log",
        "nut.l2.weigh_portions",
        "nut.l3.weekly_check",
        "sw.l3.rest_day"
      ],
      "milestones": [
        {
          "id": "m1",
          "label": "Baseline",
          "kind": "log"
        },
        {
          "id": "m2",
          "label": "Within chosen band 4 weeks",
          "kind": "metric"
        }
      ],
      "targets_are": "app defaults unless target_basis names a source; user can edit all"
    }
  ]
}
```

## Emphasis keys

```json
{
  "block": "table",
  "id": "body.emphasis_keys",
  "rows": [
    {
      "key": "cardio",
      "fitness_tasks": [
        "fit.l1.walk",
        "fit.l2.walk",
        "fit.l3.cardio"
      ]
    },
    {
      "key": "mobility",
      "fitness_tasks": [
        "fit.l1.mobility",
        "fit.l2.flow",
        "fit.l2.stretch"
      ]
    },
    {
      "key": "lower_body",
      "fitness_tasks": [
        "fit.l3.circuit",
        "pg.l2.glute_bridge",
        "fit.l4.integrated"
      ]
    },
    {
      "key": "core",
      "fitness_tasks": [
        "fit.l3.circuit",
        "pg.l1.wall_stand"
      ]
    },
    {
      "key": "upper_light",
      "fitness_tasks": [
        "fit.l3.upper_light"
      ]
    }
  ],
  "note": "Weights are app defaults: the scheduler fills weekly fitness slots in proportion."
}
```

## Sexual-wellness integration

```json
{
  "block": "table",
  "id": "body.sexual_integration",
  "rows": [
    {
      "track": "fitness",
      "link": "Pelvic floor sets after mobility; reverse kegels after stretching; rest days shared with sw.l3.rest_day"
    },
    {
      "track": "posture",
      "link": "Neutral pelvis in pg.l1.wall_stand pairs with sw.l1.pf_long"
    },
    {
      "track": "nutrition",
      "link": "No direct tasks; hydration note only"
    },
    {
      "track": "recovery",
      "link": "Recovery days count for both fitness and sexual tracks"
    }
  ],
  "note": "Non-explicit wellness content only."
}
```

## Custom goals

```json
{
  "block": "custom_goal_schema",
  "fields": {
    "id": "string",
    "title": "string",
    "metric": "string (preset metric id or free text)",
    "target": "number or {min,max} or direction",
    "unit": "cm|kg|ratio|reps|seconds|pass/fail|other",
    "baseline": "number, set on creation",
    "target_date": "ISO date, optional",
    "linked_tracks": [
      "fitness",
      "nutrition",
      "lifestyle",
      "sexual"
    ],
    "linked_tasks": "task ids, optional",
    "milestones": "same shape as presets"
  },
  "validation": [
    "metric weight/BMI: min BMI 18.5 from user height; lower values rejected",
    "any calorie target clamped to q.cal_floor",
    "waist or hip targets cannot be linked to spot-reduction claims; app shows the no-spot-reduction note",
    "target_date earlier than NHS 0.5–1 kg/week pace implies is flagged, not blocked"
  ]
}
```

## Sources

- [S1] NHS: Overweight and obesity (waist more than half height; 0.5–1 kg a week; lower BMI cut-offs for some groups; BMI can't tell muscle from fat): https://www.nhs.uk/conditions/overweight-and-obesity/
- [S2] NHS: BMI calculator for adults: https://www.nhs.uk/health-assessment-tools/calculate-your-body-mass-index/calculate-bmi-for-adults
- [S3] MyHealth London (NHS): Measurements matter (BMI below 18.5 underweight; 18.5–24.9 healthy; not for eating disorders): https://www.myhealthlondon.nhs.uk/be-healthier/lose-weight/measurements-matter/
- [S4] WHO: Obesity and overweight fact sheet (BMI ≥25 overweight, ≥30 obese): https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight
- [S5] WHO: Physical activity fact sheet: https://www.who.int/news-room/fact-sheets/detail/physical-activity
- [S6] PubMed 21804427: spot reduction study: https://pubmed.ncbi.nlm.nih.gov/21804427/
- [S7] NHS Dynamic Health: Pelvic floor exercises for men: https://dynamichealth.nhs.uk/help-and-advice/pelvic-health/pelvic-floor-exercises-for-men/

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "NHS: Overweight and obesity (waist more than half height; 0.5–1 kg a week; lower BMI cut-offs for some groups; BMI can't tell muscle from fat)",
      "url": "https://www.nhs.uk/conditions/overweight-and-obesity/"
    },
    {
      "id": "S2",
      "title": "NHS: BMI calculator for adults",
      "url": "https://www.nhs.uk/health-assessment-tools/calculate-your-body-mass-index/calculate-bmi-for-adults"
    },
    {
      "id": "S3",
      "title": "MyHealth London (NHS): Measurements matter (BMI below 18.5 underweight; 18.5–24.9 healthy; not for eating disorders)",
      "url": "https://www.myhealthlondon.nhs.uk/be-healthier/lose-weight/measurements-matter/"
    },
    {
      "id": "S4",
      "title": "WHO: Obesity and overweight fact sheet (BMI ≥25 overweight, ≥30 obese)",
      "url": "https://www.who.int/news-room/fact-sheets/detail/obesity-and-overweight"
    },
    {
      "id": "S5",
      "title": "WHO: Physical activity fact sheet",
      "url": "https://www.who.int/news-room/fact-sheets/detail/physical-activity"
    },
    {
      "id": "S6",
      "title": "PubMed 21804427: spot reduction study",
      "url": "https://pubmed.ncbi.nlm.nih.gov/21804427/"
    },
    {
      "id": "S7",
      "title": "NHS Dynamic Health: Pelvic floor exercises for men",
      "url": "https://dynamichealth.nhs.uk/help-and-advice/pelvic-health/pelvic-floor-exercises-for-men/"
    }
  ]
}
```
