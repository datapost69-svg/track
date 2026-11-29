# Posture and gait

Lifestyle track. Alignment drills (levels 1–2) are general physiotherapy posture guidance. Gait drills (levels 3–4) are presentation choices: stride, foot line and arm swing that the user picks; they are not health targets and have no clinical source. Any drill that causes pain stops.

```json
{
  "block": "programme",
  "id": "posture-gait",
  "track": "lifestyle",
  "title": "Posture and gait"
}
```

## Items

```json
{
  "block": "items",
  "items": [
    {
      "id": "pg.wall",
      "name": "Clear wall space",
      "category": "posture-gait",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false,
      "notes": "Virtual; always available."
    },
    {
      "id": "pg.mat",
      "name": "Exercise mat",
      "category": "posture-gait",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "pg.mirror",
      "name": "Full-length mirror",
      "category": "posture-gait",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": false
    },
    {
      "id": "pg.phone_stand",
      "name": "Phone stand for video",
      "category": "posture-gait",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": true
    },
    {
      "id": "pg.flat_shoes",
      "name": "Flat comfortable shoes",
      "category": "posture-gait",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": false
    },
    {
      "id": "pg.heels_low",
      "name": "Low block heel or platform (optional)",
      "category": "posture-gait",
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
  "programme": "posture-gait",
  "levels": [
    {
      "level": 1,
      "name": "Alignment",
      "entry": {
        "track": "lifestyle",
        "phase": 1,
        "default_logged_days": 0
      },
      "tasks": [
        {
          "id": "pg.l1.wall_stand",
          "title": "Wall stand",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "am"
          },
          "minutes": 2,
          "items": [
            "pg.wall"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Back and bottom touching the wall, heels slightly away.",
            "Shoulders back and relaxed, head level, chin not poking out.",
            "Hold 30–60 s breathing normally; step away and keep the position."
          ],
          "why": "Gives a reference for ears-shoulders-hips alignment.",
          "mistakes": [
            "Arching the lower back hard.",
            "Pulling the chin up."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "pg.l1.sit_check",
          "title": "Sitting set-up check",
          "frequency": {
            "type": "daily",
            "times": 3,
            "slot": "any"
          },
          "minutes": 1,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Bottom at the back of the seat, lower back supported.",
            "Feet flat, knees level with hips, shoulders relaxed.",
            "Imagine a string drawing the top of the head up."
          ],
          "why": "A supported seat stops slumping and static loading.",
          "mistakes": [
            "Perching on the seat edge.",
            "Staying in one position for hours."
          ],
          "src": [
            "S1"
          ]
        },
        {
          "id": "pg.l1.shoulder_squeeze",
          "title": "Shoulder blade squeeze",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 2,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Clasp hands behind you; squeeze shoulder blades together 10 s.",
            "Relax. Repeat 10 times."
          ],
          "why": "Counters rounded shoulders.",
          "mistakes": [
            "Shrugging the shoulders up while squeezing."
          ],
          "src": [
            "S2"
          ]
        },
        {
          "id": "pg.l1.breaks",
          "title": "Movement breaks",
          "frequency": {
            "type": "daily",
            "times": 4,
            "slot": "any"
          },
          "minutes": 1,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Stand, reach both arms overhead, lower slowly with shoulders relaxed.",
            "Vary tasks; don't sit unbroken for long periods."
          ],
          "why": "Regular breaks reduce static loading and fatigue.",
          "mistakes": [
            "Ignoring breaks during long screen sessions."
          ],
          "src": [
            "S1",
            "S2"
          ]
        }
      ]
    },
    {
      "level": 2,
      "name": "Hip mobility",
      "entry": {
        "track": "lifestyle",
        "phase": 2,
        "default_logged_days": 14
      },
      "tasks": [
        {
          "id": "pg.l2.hip_flexor",
          "title": "Kneeling hip-flexor stretch",
          "frequency": {
            "type": "times_per_week",
            "times": 4,
            "slot": "any"
          },
          "minutes": 4,
          "items": [
            "pg.mat"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Half-kneel, back knee on the mat.",
            "Tuck the pelvis slightly and shift forward until a stretch is felt at the front of the back hip.",
            "Hold 30 s, 2 rounds per side."
          ],
          "why": "Hip flexors shorten with sitting; length here lets the pelvis sit level.",
          "mistakes": [
            "Arching the lower back instead of tucking."
          ],
          "src": [
            "S3"
          ]
        },
        {
          "id": "pg.l2.ninety_ninety",
          "title": "90/90 hip switches",
          "frequency": {
            "type": "times_per_week",
            "times": 4,
            "slot": "any"
          },
          "minutes": 4,
          "items": [
            "pg.mat"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Sit with both knees bent 90°, one leg in front, one to the side.",
            "Rotate both knees to the other side slowly.",
            "10 switches."
          ],
          "why": "Trains hip rotation used in a narrower walking line.",
          "mistakes": [
            "Forcing range with hands."
          ]
        },
        {
          "id": "pg.l2.glute_bridge",
          "title": "Glute bridge",
          "frequency": {
            "type": "times_per_week",
            "times": 3,
            "slot": "any"
          },
          "minutes": 4,
          "items": [
            "pg.mat"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "On your back, knees bent, feet hip-width.",
            "Lift hips by squeezing glutes; ribs stay down.",
            "2 x 15."
          ],
          "why": "Glute activation supports a level pelvis while walking.",
          "mistakes": [
            "Pushing through the lower back."
          ]
        },
        {
          "id": "pg.l2.side_bend",
          "title": "Standing side bends",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 2,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Feet slightly apart, hands on hips.",
            "Twist slowly from the waist to each side, hold 10 s, don't lean over.",
            "5 per side."
          ],
          "why": "Mobilises the trunk for a freer arm swing.",
          "mistakes": [
            "Leaning sideways instead of rotating."
          ],
          "src": [
            "S2"
          ]
        }
      ]
    },
    {
      "level": 3,
      "name": "Gait drills",
      "entry": {
        "track": "lifestyle",
        "phase": 3,
        "default_logged_days": 42
      },
      "tasks": [
        {
          "id": "pg.l3.line_walk",
          "title": "Line walk",
          "frequency": {
            "type": "times_per_week",
            "times": 4,
            "slot": "any"
          },
          "minutes": 5,
          "items": [
            "pg.flat_shoes"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Walk 10 m along a floor line, feet landing close to the line (not crossing it).",
            "Stride slightly shorter than usual; heel to toe; knees soft.",
            "5 lengths; video the last one if a stand is available."
          ],
          "why": "A narrower foot line and shorter stride change the overall walking silhouette; a presentation choice, not a health target.",
          "mistakes": [
            "Crossing feet over the line (unstable).",
            "Locking knees."
          ]
        },
        {
          "id": "pg.l3.arm_swing",
          "title": "Arm swing drill",
          "frequency": {
            "type": "times_per_week",
            "times": 4,
            "slot": "any"
          },
          "minutes": 3,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Walk with arms relaxed; let swing come from the shoulder, elbows soft.",
            "Hands pass close to the body rather than wide.",
            "3 lengths each: natural, close, then your chosen version."
          ],
          "why": "Arm path and width are a large part of how a walk reads.",
          "mistakes": [
            "Stiff, held arms."
          ]
        },
        {
          "id": "pg.l3.mirror_review",
          "title": "Mirror / video review",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "any"
          },
          "minutes": 5,
          "items": [
            "pg.mirror"
          ],
          "items_any": [
            "pg.mirror",
            "pg.phone_stand"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Compare standing posture and walk with last week's video (stored locally).",
            "Pick one point to change next week."
          ],
          "why": "One change at a time is easier to make habitual.",
          "mistakes": [
            "Changing stride, arms and posture all at once."
          ]
        }
      ]
    },
    {
      "level": 4,
      "name": "Integration",
      "entry": {
        "track": "lifestyle",
        "phase": 4,
        "default_logged_days": 84
      },
      "tasks": [
        {
          "id": "pg.l4.real_walk",
          "title": "Walk practice outside",
          "frequency": {
            "type": "times_per_week",
            "times": 3,
            "slot": "any"
          },
          "minutes": 10,
          "items": [
            "pg.flat_shoes"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "10 minutes of normal walking using the chosen stride and arm swing.",
            "Check posture every few minutes (head level, shoulders relaxed)."
          ],
          "why": "Carryover to real walking is the goal; drills alone don't transfer.",
          "mistakes": [
            "Only practising indoors."
          ]
        },
        {
          "id": "pg.l4.transitions",
          "title": "Sit-to-stand and seated position",
          "frequency": {
            "type": "times_per_week",
            "times": 3,
            "slot": "any"
          },
          "minutes": 5,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Stand up with knees together-ish, weight through both feet, without pushing off thighs.",
            "Sit with knees closer together or legs crossed at the ankle (choice).",
            "10 reps."
          ],
          "why": "Transitions and seated position are seen as often as walking.",
          "mistakes": [
            "Dropping into the chair."
          ]
        },
        {
          "id": "pg.l4.heels",
          "title": "Low-heel walking (optional)",
          "frequency": {
            "type": "times_per_week",
            "times": 2,
            "slot": "any"
          },
          "minutes": 10,
          "items": [
            "pg.heels_low"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Start on a hard floor at home, 5 minutes.",
            "Shorter stride; land heel then toe.",
            "Stop if feet, knees or back hurt."
          ],
          "why": "Gradual exposure avoids strain from a new shoe shape.",
          "mistakes": [
            "Long outings in new heels."
          ],
          "safety": "Stop on pain."
        }
      ]
    }
  ]
}
```

## Sources

- [S1] South Tees Hospitals NHS FT Physiotherapy: Posture: https://www.southtees.nhs.uk/resources/posture-2/
- [S2] Kent Community Health NHS FT: Good posture programme: https://www.kentcht.nhs.uk/leaflet/good-posture-programme/
- [S3] ACSM flexibility guidance as summarised in CSU Nutrition and Physical Fitness, ch. 1.7: https://pressbooks.calstate.edu/nutritionandfitness/chapter/designing-a-structured-exercise-program/

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "South Tees Hospitals NHS FT Physiotherapy: Posture",
      "url": "https://www.southtees.nhs.uk/resources/posture-2/"
    },
    {
      "id": "S2",
      "title": "Kent Community Health NHS FT: Good posture programme",
      "url": "https://www.kentcht.nhs.uk/leaflet/good-posture-programme/"
    },
    {
      "id": "S3",
      "title": "ACSM flexibility guidance as summarised in CSU Nutrition and Physical Fitness, ch. 1.7",
      "url": "https://pressbooks.calstate.edu/nutritionandfitness/chapter/designing-a-structured-exercise-program/"
    }
  ]
}
```
