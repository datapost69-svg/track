# Soft-physique fitness

Fitness track. Progression follows the spec: mobility/posture -> longer flows -> light controlled circuits -> integrated movement. Emphasis: glutes and hips, core/posture, flexibility, light cardio. Upper-body hypertrophy is avoided (high reps, light load, no heavy pressing). Each session task has an `exercises` list (name + dose) the generator can rotate.

Honest note: you can't spot-reduce fat. A slimmer-looking waist comes from lower overall body fat (nutrition track + activity), posture, and glute/hip development changing the waist-to-hip proportion.

```json
{
  "block": "programme",
  "id": "fitness",
  "track": "fitness",
  "title": "Soft-physique fitness"
}
```

## Items

```json
{
  "block": "items",
  "items": [
    {
      "id": "fit.mat",
      "name": "Exercise mat",
      "category": "fitness",
      "track": "fitness",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "fit.shoes",
      "name": "Walking/trainer shoes",
      "category": "fitness",
      "track": "fitness",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "fit.mini_band",
      "name": "Mini loop resistance band (light/medium)",
      "category": "fitness",
      "track": "fitness",
      "min_phase": 2,
      "optional": false
    },
    {
      "id": "fit.long_band",
      "name": "Long resistance band (light)",
      "category": "fitness",
      "track": "fitness",
      "min_phase": 3,
      "optional": false
    },
    {
      "id": "fit.dumbbells_light",
      "name": "Light dumbbells (pair)",
      "category": "fitness",
      "track": "fitness",
      "min_phase": 3,
      "optional": true,
      "notes": "Lower-body and light upper-body endurance only."
    },
    {
      "id": "fit.step",
      "name": "Step or sturdy low box",
      "category": "fitness",
      "track": "fitness",
      "min_phase": 3,
      "optional": true
    },
    {
      "id": "fit.foam_roller",
      "name": "Foam roller",
      "category": "fitness",
      "track": "fitness",
      "min_phase": 2,
      "optional": true
    },
    {
      "id": "fit.tape",
      "name": "Tape measure",
      "category": "fitness",
      "track": "fitness",
      "min_phase": 1,
      "optional": false,
      "notes": "Waist and hip measurements (photo/measurement log)."
    }
  ]
}
```

## Levels and tasks

```json
{
  "block": "levels",
  "programme": "fitness",
  "levels": [
    {
      "level": 1,
      "name": "Mobility and posture",
      "entry": {
        "track": "fitness",
        "phase": 1,
        "default_logged_days": 0
      },
      "tasks": [
        {
          "id": "fit.l1.mobility",
          "title": "Mobility and posture session",
          "frequency": {
            "type": "times_per_week",
            "times": 4,
            "slot": "any"
          },
          "minutes": 15,
          "items": [
            "fit.mat"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Do the listed moves in order, slowly, breathing throughout.",
            "Stay at mild tension; no pain.",
            "Log done + optional notes."
          ],
          "why": "Builds range of motion and posture control before load is added.",
          "mistakes": [
            "Rushing through reps.",
            "Stretching cold muscles hard."
          ],
          "safety": "Stop any move that causes pain.",
          "src": [
            "S2"
          ],
          "exercises": [
            {
              "name": "cat-cow",
              "dose": "10 slow reps"
            },
            {
              "name": "glute bridge",
              "dose": "2x12"
            },
            {
              "name": "bird-dog",
              "dose": "2x8 per side"
            },
            {
              "name": "dead bug",
              "dose": "2x8 per side"
            },
            {
              "name": "kneeling hip-flexor stretch",
              "dose": "2x30 s per side"
            },
            {
              "name": "childs pose with breathing",
              "dose": "60 s"
            }
          ]
        },
        {
          "id": "fit.l1.walk",
          "title": "Walk",
          "frequency": {
            "type": "times_per_week",
            "times": 5,
            "slot": "any"
          },
          "minutes": 20,
          "items": [
            "fit.shoes"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Brisk walk where talking is possible but singing isn't (moderate intensity).",
            "Start at 15–20 min; add 5 min a week up to 30 min."
          ],
          "why": "WHO/ACSM: at least 150 minutes of moderate activity a week for adults; build gradually.",
          "mistakes": [
            "Starting with long daily walks and quitting."
          ],
          "src": [
            "S1",
            "S2"
          ]
        },
        {
          "id": "fit.l1.measure",
          "title": "Measurements (every 2 weeks)",
          "frequency": {
            "type": "every_n_days",
            "n": 14,
            "slot": "any"
          },
          "minutes": 5,
          "items": [
            "fit.tape"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Morning, same conditions: waist at the narrowest point, hips at the widest.",
            "Log in the measurement log (local); optional photo."
          ],
          "why": "Trend data shows change better than the mirror.",
          "mistakes": [
            "Measuring daily."
          ]
        }
      ]
    },
    {
      "level": 2,
      "name": "Longer flows",
      "entry": {
        "track": "fitness",
        "phase": 2,
        "default_logged_days": 14
      },
      "tasks": [
        {
          "id": "fit.l2.flow",
          "title": "Longer flow (mobility + glutes)",
          "frequency": {
            "type": "times_per_week",
            "times": 4,
            "slot": "any"
          },
          "minutes": 25,
          "items": [
            "fit.mat",
            "fit.mini_band"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Move through the sequence continuously, 2 rounds.",
            "Controlled pace; full range.",
            "Log done."
          ],
          "why": "Longer continuous flows add muscular endurance to mobility.",
          "mistakes": [
            "Letting the knees cave in on band moves."
          ],
          "src": [
            "S2"
          ],
          "exercises": [
            {
              "name": "cat-cow",
              "dose": "8 reps"
            },
            {
              "name": "banded glute bridge",
              "dose": "2x15"
            },
            {
              "name": "banded clamshell",
              "dose": "2x15 per side"
            },
            {
              "name": "side-lying leg raise",
              "dose": "2x15 per side"
            },
            {
              "name": "donkey kick",
              "dose": "2x15 per side"
            },
            {
              "name": "90/90 hip switches",
              "dose": "10"
            },
            {
              "name": "low lunge + reach",
              "dose": "5 per side"
            },
            {
              "name": "seated forward fold",
              "dose": "2x30 s"
            }
          ]
        },
        {
          "id": "fit.l2.stretch",
          "title": "Flexibility session",
          "frequency": {
            "type": "times_per_week",
            "times": 3,
            "slot": "any"
          },
          "minutes": 12,
          "items": [
            "fit.mat"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Warm up 3–5 min first (walk, marching).",
            "Hold each stretch 10–30 s to mild tightness, repeat to ~60 s total per stretch."
          ],
          "why": "ACSM: flexibility 2–3 days a week, 10–30 s holds, ~60 s per stretch, muscles warm.",
          "mistakes": [
            "Bouncing.",
            "Stretching into pain."
          ],
          "src": [
            "S2"
          ],
          "exercises": [
            {
              "name": "hamstring stretch",
              "dose": "60 s/side total"
            },
            {
              "name": "hip-flexor stretch",
              "dose": "60 s/side"
            },
            {
              "name": "figure-4 glute stretch",
              "dose": "60 s/side"
            },
            {
              "name": "butterfly (adductors)",
              "dose": "60 s"
            },
            {
              "name": "chest-opener at doorway",
              "dose": "60 s"
            },
            {
              "name": "thoracic rotation",
              "dose": "8 per side"
            }
          ]
        },
        {
          "id": "fit.l2.walk",
          "title": "Walk",
          "frequency": {
            "type": "times_per_week",
            "times": 5,
            "slot": "any"
          },
          "minutes": 30,
          "items": [
            "fit.shoes"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Moderate pace, 30 min.",
            "One walk a week can include hills or stairs."
          ],
          "why": "Toward 150+ min/week of moderate activity.",
          "mistakes": [
            "Skipping recovery days entirely."
          ],
          "replaces": "fit.l1.walk",
          "src": [
            "S1"
          ]
        }
      ]
    },
    {
      "level": 3,
      "name": "Light controlled circuits",
      "entry": {
        "track": "fitness",
        "phase": 3,
        "default_logged_days": 42
      },
      "tasks": [
        {
          "id": "fit.l3.circuit",
          "title": "Light controlled circuit (lower body + core)",
          "frequency": {
            "type": "times_per_week",
            "times": 3,
            "slot": "any"
          },
          "minutes": 30,
          "items": [
            "fit.mat",
            "fit.mini_band"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Warm up 5 min.",
            "3 rounds; 15–20 reps per move (muscular-endurance range), 60 s rest between rounds.",
            "Moderate load: last reps effortful but clean.",
            "Cool down with 5 min stretching."
          ],
          "why": "15–20 reps trains muscular endurance; 48 h between sessions for the same muscles allows recovery.",
          "mistakes": [
            "Adding heavy load to chase size.",
            "Same muscle group on back-to-back days."
          ],
          "safety": "Stop on joint pain.",
          "src": [
            "S2"
          ],
          "exercises": [
            {
              "name": "goblet or bodyweight squat",
              "dose": "15-20"
            },
            {
              "name": "banded lateral walk",
              "dose": "15 steps/side"
            },
            {
              "name": "reverse lunge",
              "dose": "15/side"
            },
            {
              "name": "single-leg glute bridge",
              "dose": "15/side"
            },
            {
              "name": "step-up",
              "dose": "15/side",
              "notes": "needs fit.step"
            },
            {
              "name": "side plank",
              "dose": "20-30 s/side"
            },
            {
              "name": "dead bug",
              "dose": "15/side"
            }
          ]
        },
        {
          "id": "fit.l3.upper_light",
          "title": "Light upper-body endurance (optional)",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "any"
          },
          "minutes": 12,
          "items": [
            "fit.long_band"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Light band only; 2 sets of 20.",
            "No heavy pressing; stop well short of failure."
          ],
          "why": "Keeps shoulders and upper back functional for posture without targeting size.",
          "mistakes": [
            "Progressing to heavy presses or push-ups to failure."
          ],
          "src": [
            "S2"
          ],
          "exercises": [
            {
              "name": "band pull-apart",
              "dose": "2x20"
            },
            {
              "name": "band face pull",
              "dose": "2x20"
            },
            {
              "name": "band row",
              "dose": "2x20"
            }
          ]
        },
        {
          "id": "fit.l3.cardio",
          "title": "Light cardio mix",
          "frequency": {
            "type": "times_per_week",
            "times": 4,
            "slot": "any"
          },
          "minutes": 30,
          "items": [
            "fit.shoes"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Walk, cycle, swim or dance at moderate intensity.",
            "Total weekly moderate minutes logged toward 150–300."
          ],
          "why": "WHO range: 150–300 min/week moderate activity.",
          "mistakes": [
            "All cardio at high intensity."
          ],
          "replaces": "fit.l2.walk",
          "src": [
            "S1",
            "S2"
          ]
        }
      ]
    },
    {
      "level": 4,
      "name": "Integrated movement",
      "entry": {
        "track": "fitness",
        "phase": 4,
        "default_logged_days": 84
      },
      "tasks": [
        {
          "id": "fit.l4.integrated",
          "title": "Integrated movement session",
          "frequency": {
            "type": "times_per_week",
            "times": 3,
            "slot": "any"
          },
          "minutes": 40,
          "items": [
            "fit.mat",
            "fit.mini_band"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "10 min flow (from level 2).",
            "20 min circuit (from level 3) with one move swapped each week for variety.",
            "10 min stretching or dance-based cardio."
          ],
          "why": "Combines mobility, endurance and coordination (ACSM neuromotor: 2–3 days, 20–30 min).",
          "mistakes": [
            "Dropping the mobility part when short on time."
          ],
          "src": [
            "S2"
          ],
          "exercises": [
            {
              "name": "flow block",
              "dose": "10 min"
            },
            {
              "name": "circuit block",
              "dose": "20 min"
            },
            {
              "name": "stretch or dance block",
              "dose": "10 min"
            }
          ]
        },
        {
          "id": "fit.l4.dance_pilates",
          "title": "Dance, barre, yoga or pilates class/video",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "any"
          },
          "minutes": 40,
          "items": [
            "fit.mat"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Pick one low-impact class or video.",
            "Log done."
          ],
          "why": "Neuromotor work (balance, coordination) plus endurance without bulk.",
          "mistakes": [
            "Treating it as max-effort."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "fit.l4.rest",
          "title": "Planned rest day",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "any"
          },
          "minutes": 0,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "No structured training; easy walk allowed.",
            "Log rest."
          ],
          "why": "Recovery lets the body adapt; overtraining raises injury risk.",
          "mistakes": [
            "Training every day with no easy days."
          ],
          "src": [
            "S2"
          ]
        }
      ]
    }
  ]
}
```

## Generator rules

```json
{
  "block": "table",
  "id": "fitness.rules",
  "rows": [
    {
      "rule": "no_heavy_upper_press",
      "detail": "Generator never schedules heavy bench/overhead pressing or upper-body work below 15 reps."
    },
    {
      "rule": "rep_range",
      "detail": "Lower body and core: 15–20 reps (endurance range). Upper body: light band 20 reps, max 1x/week."
    },
    {
      "rule": "recovery_48h",
      "detail": "No circuit for the same muscle group within 48 h.",
      "src": [
        "S2"
      ]
    },
    {
      "rule": "scale_by_completion",
      "detail": "If fewer than half of last 7 days' scheduled sessions were logged, use the shorter version (minus 1 round / minus 10 min) - app default."
    },
    {
      "rule": "spot_reduction",
      "detail": "Waist appearance comes from overall body fat plus posture and the hip/glute shape around it. Abdominal exercise alone does not reduce belly fat (6-week RCT: no change in abdominal fat or circumference; endurance improved). Core work is included for posture and control.",
      "src": [
        "S3"
      ]
    }
  ]
}
```

Existing injuries, joint problems or medical conditions: check with a doctor or physiotherapist before starting (questionnaire `q.fitness_limits` swaps or removes moves).

## Sources

- [S1] WHO fact sheet: Physical activity: https://www.who.int/news-room/fact-sheets/detail/physical-activity
- [S2] ACSM guidelines as summarised in CSU Nutrition and Physical Fitness, ch. 1.7 (cardio, strength, flexibility, neuromotor): https://pressbooks.calstate.edu/nutritionandfitness/chapter/designing-a-structured-exercise-program/
- [S3] Vispute et al. (2011), The effect of abdominal exercise on abdominal fat, J Strength Cond Res (PubMed): https://pubmed.ncbi.nlm.nih.gov/21804427/

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "WHO fact sheet: Physical activity",
      "url": "https://www.who.int/news-room/fact-sheets/detail/physical-activity"
    },
    {
      "id": "S2",
      "title": "ACSM guidelines as summarised in CSU Nutrition and Physical Fitness, ch. 1.7 (cardio, strength, flexibility, neuromotor)",
      "url": "https://pressbooks.calstate.edu/nutritionandfitness/chapter/designing-a-structured-exercise-program/"
    },
    {
      "id": "S3",
      "title": "Vispute et al. (2011), The effect of abdominal exercise on abdominal fat, J Strength Cond Res (PubMed)",
      "url": "https://pubmed.ncbi.nlm.nih.gov/21804427/"
    }
  ]
}
```
