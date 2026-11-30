# BPM player (sexual track, optional)

Sexual track, optional and off by default (opt-in; no plan slot unless added; never blocks phase advancement). A metronome tied to the day's session goal. Stop on pain or numbness. Runs by beats or rounds until the user stops it; no countdown timer anywhere. Each type has a target BPM and an optional pattern per level 1-7, a range, and caps. Tempos are design defaults unless a type lists `src`; they are not clinical claims. Oral (jaw, lip, tongue) exercises get tap-for-BPM. Saved per-exercise preferences override defaults until reset. Library categories are referenced by key only.

```json
{
  "block": "programme",
  "id": "bpm",
  "track": "sexual",
  "title": "BPM player",
  "optional": true,
  "default_enabled": false,
  "scheduled_by_default": false
}
```

## Safety

```json
{
  "block": "safety",
  "id": "bpm.safety",
  "note": "Stop on pain or numbness.",
  "also": [
    "sw.l3.rest_day",
    "caps per type",
    "sexual-wellness stop rule"
  ]
}
```

## Pattern kinds

```json
{
  "block": "table",
  "id": "bpm.pattern_kinds",
  "rows": [
    {
      "id": "pat.steady",
      "fields": [
        "beats"
      ]
    },
    {
      "id": "pat.ramp_up",
      "fields": [
        "start_bpm",
        "end_bpm",
        "over_beats"
      ]
    },
    {
      "id": "pat.intervals",
      "fields": [
        "work_beats",
        "rest_beats",
        "rounds"
      ]
    },
    {
      "id": "pat.slow_fast",
      "fields": [
        "slow_bpm",
        "fast_bpm",
        "beats_per_half",
        "rounds"
      ]
    }
  ],
  "note": "Stable ids. Each level pattern also has a stable id <type id>.l<level>, e.g. bpm.pf_quick.l3."
}
```

## Types and levels

```json
{
  "block": "bpm_types",
  "levels": [
    1,
    2,
    3,
    4,
    5,
    6,
    7
  ],
  "pattern_kinds": [
    "pat.steady",
    "pat.ramp_up",
    "pat.intervals",
    "pat.slow_fast"
  ],
  "types": [
    {
      "id": "bpm.pf_quick",
      "optional": true,
      "title": "Pelvic floor: quick contractions",
      "beat_means": "beat 1 = squeeze and lift, beat 2 = let go fully; one rep = 2 beats",
      "range": {
        "min_bpm": 30,
        "max_bpm": 72
      },
      "easier_direction": "lower",
      "default_bpm": 36,
      "caps": {
        "max_step_per_level": 6,
        "max_change_per_week": 6
      },
      "tempo_basis": "rep counts and full-release rule from S1 (quick squeeze, immediate full relax, up to 10); BPM values are design defaults",
      "src": [
        "S1"
      ],
      "tap_tempo": false,
      "levels": [
        {
          "level": 1,
          "bpm": 36,
          "pattern": {
            "id": "bpm.pf_quick.l1",
            "kind": "pat.steady",
            "beats": 10
          },
          "why": "Slow start so each squeeze is followed by a full release."
        },
        {
          "level": 2,
          "bpm": 40,
          "pattern": {
            "id": "bpm.pf_quick.l2",
            "kind": "pat.steady",
            "beats": 16
          },
          "why": "More reps at a slightly quicker pace."
        },
        {
          "level": 3,
          "bpm": 44,
          "pattern": {
            "id": "bpm.pf_quick.l3",
            "kind": "pat.steady",
            "beats": 20
          },
          "why": "Full set of 10 (NHS maximum per set)."
        },
        {
          "level": 4,
          "bpm": 48,
          "pattern": {
            "id": "bpm.pf_quick.l4",
            "kind": "pat.steady",
            "beats": 20
          },
          "why": "Same set, slightly quicker."
        },
        {
          "level": 5,
          "bpm": 54,
          "pattern": {
            "id": "bpm.pf_quick.l5",
            "kind": "pat.ramp_up",
            "start_bpm": 42,
            "end_bpm": 54,
            "over_beats": 8
          },
          "why": "Short ramp so the first reps stay controlled."
        },
        {
          "level": 6,
          "bpm": 60,
          "pattern": {
            "id": "bpm.pf_quick.l6",
            "kind": "pat.ramp_up",
            "start_bpm": 48,
            "end_bpm": 60,
            "over_beats": 8
          },
          "why": "Quicker pace; release still complete on every second beat."
        },
        {
          "level": 7,
          "bpm": 66,
          "pattern": {
            "id": "bpm.pf_quick.l7",
            "kind": "pat.ramp_up",
            "start_bpm": 54,
            "end_bpm": 66,
            "over_beats": 8
          },
          "why": "Top of the default range; go back a level if the release gets lost."
        }
      ],
      "links": {
        "task_ids": [
          "sw.l1.pf_quick",
          "sw.l2.pf_positions",
          "sw.l4.pf_maintain",
          "alt.sw.pf_short",
          "alt.sw.pf_standing",
          "alt.sw.pf_lying"
        ],
        "app_pairing_keys": [
          "pelvic_floor"
        ],
        "library_category_keys": [
          "Control"
        ]
      }
    },
    {
      "id": "bpm.pf_long",
      "optional": true,
      "title": "Pelvic floor: long holds",
      "beat_means": "1 beat = 1 counted second at 60 BPM; hold for work_beats, relax for rest_beats",
      "range": {
        "min_bpm": 60,
        "max_bpm": 72
      },
      "easier_direction": "lower",
      "default_bpm": 60,
      "caps": {
        "max_step_per_level": 0,
        "max_change_per_week": 0
      },
      "tempo_basis": "hold max 10 s, up to 10 reps, full relax between (S1); 60 BPM so beats equal seconds; min 60 so a 10-beat hold never exceeds 10 s",
      "src": [
        "S1"
      ],
      "tap_tempo": false,
      "levels": [
        {
          "level": 1,
          "bpm": 60,
          "pattern": {
            "id": "bpm.pf_long.l1",
            "kind": "pat.intervals",
            "work_beats": 3,
            "rest_beats": 3,
            "rounds": 5
          },
          "why": "3-beat holds, 5 reps (level 1 dose)."
        },
        {
          "level": 2,
          "bpm": 60,
          "pattern": {
            "id": "bpm.pf_long.l2",
            "kind": "pat.intervals",
            "work_beats": 6,
            "rest_beats": 6,
            "rounds": 8
          },
          "why": "6-beat holds, 8 reps."
        },
        {
          "level": 3,
          "bpm": 60,
          "pattern": {
            "id": "bpm.pf_long.l3",
            "kind": "pat.intervals",
            "work_beats": 8,
            "rest_beats": 8,
            "rounds": 10
          },
          "why": "8-beat holds, 10 reps."
        },
        {
          "level": 4,
          "bpm": 60,
          "pattern": {
            "id": "bpm.pf_long.l4",
            "kind": "pat.intervals",
            "work_beats": 10,
            "rest_beats": 10,
            "rounds": 10
          },
          "why": "10-beat holds, 10 reps: NHS maximum reached."
        },
        {
          "level": 5,
          "bpm": 60,
          "pattern": {
            "id": "bpm.pf_long.l5",
            "kind": "pat.intervals",
            "work_beats": 10,
            "rest_beats": 10,
            "rounds": 10
          },
          "why": "Dose stays at the maximum; progress by position (sw.l2.pf_positions)."
        },
        {
          "level": 6,
          "bpm": 60,
          "pattern": {
            "id": "bpm.pf_long.l6",
            "kind": "pat.intervals",
            "work_beats": 10,
            "rest_beats": 10,
            "rounds": 10
          },
          "why": "Dose stays at the maximum; mix positions."
        },
        {
          "level": 7,
          "bpm": 60,
          "pattern": {
            "id": "bpm.pf_long.l7",
            "kind": "pat.intervals",
            "work_beats": 10,
            "rest_beats": 10,
            "rounds": 10
          },
          "why": "Dose stays at the maximum; maintenance."
        }
      ],
      "links": {
        "task_ids": [
          "sw.l1.pf_long",
          "sw.l2.pf_positions",
          "sw.l4.pf_maintain",
          "alt.sw.pf_lying",
          "alt.sw.pf_standing"
        ],
        "app_pairing_keys": [
          "pelvic_floor",
          "core_activation"
        ],
        "library_category_keys": [
          "Control"
        ]
      },
      "hold_rule": "work_beats * 60 / bpm must stay <= 10 (seconds); the player shortens work_beats if a manual BPM would break this"
    },
    {
      "id": "bpm.reverse_relax",
      "optional": true,
      "title": "Reverse Kegel / relaxation breathing",
      "beat_means": "10 beats per breath: in for 4 beats (let the pelvic floor soften), out for 6; breaths per minute = BPM / 10",
      "range": {
        "min_bpm": 50,
        "max_bpm": 75
      },
      "easier_direction": "higher",
      "default_bpm": 72,
      "caps": {
        "max_step_per_level": 4,
        "max_change_per_week": 4
      },
      "tempo_basis": "relax-on-in-breath cue and 15 breaths from S2 / sw.l1.reverse; around 6 breaths/min (0.1 Hz, refined ~5.5) from S4; level steps are design defaults",
      "src": [
        "S2",
        "S4"
      ],
      "tap_tempo": false,
      "levels": [
        {
          "level": 1,
          "bpm": 72,
          "pattern": {
            "id": "bpm.reverse_relax.l1",
            "kind": "pat.steady",
            "beats": 150
          },
          "why": "About 7 breaths a minute: easy start, 15 breaths."
        },
        {
          "level": 2,
          "bpm": 68,
          "pattern": {
            "id": "bpm.reverse_relax.l2",
            "kind": "pat.steady",
            "beats": 150
          },
          "why": "Slightly slower breathing."
        },
        {
          "level": 3,
          "bpm": 64,
          "pattern": {
            "id": "bpm.reverse_relax.l3",
            "kind": "pat.steady",
            "beats": 150
          },
          "why": "Closer to 6 breaths a minute."
        },
        {
          "level": 4,
          "bpm": 60,
          "pattern": {
            "id": "bpm.reverse_relax.l4",
            "kind": "pat.steady",
            "beats": 150
          },
          "why": "About 6 breaths a minute (S4)."
        },
        {
          "level": 5,
          "bpm": 60,
          "pattern": {
            "id": "bpm.reverse_relax.l5",
            "kind": "pat.steady",
            "beats": 150
          },
          "why": "Hold at about 6 a minute."
        },
        {
          "level": 6,
          "bpm": 57,
          "pattern": {
            "id": "bpm.reverse_relax.l6",
            "kind": "pat.steady",
            "beats": 150
          },
          "why": "Slightly slower; stop if it feels like air hunger."
        },
        {
          "level": 7,
          "bpm": 55,
          "pattern": {
            "id": "bpm.reverse_relax.l7",
            "kind": "pat.steady",
            "beats": 150
          },
          "why": "About 5.5 a minute, the refined average in S4; lowest default."
        }
      ],
      "links": {
        "task_ids": [
          "sw.l1.reverse",
          "alt.sw.belly_breath"
        ],
        "app_pairing_keys": [
          "belly_breath",
          "pelvic_floor"
        ],
        "library_category_keys": [
          "Control",
          "Anal",
          "Prostate"
        ]
      }
    },
    {
      "id": "bpm.breath",
      "optional": true,
      "title": "Diaphragmatic paced breathing",
      "beat_means": "10 beats per breath: in for 4, out for 6; breaths per minute = BPM / 10",
      "range": {
        "min_bpm": 50,
        "max_bpm": 75
      },
      "easier_direction": "higher",
      "default_bpm": 75,
      "caps": {
        "max_step_per_level": 5,
        "max_change_per_week": 5
      },
      "tempo_basis": "around 6 breaths/min (0.1 Hz, refined ~5.5) from S4; start rate and steps are design defaults",
      "src": [
        "S4"
      ],
      "tap_tempo": false,
      "levels": [
        {
          "level": 1,
          "bpm": 75,
          "pattern": {
            "id": "bpm.breath.l1",
            "kind": "pat.steady",
            "beats": 120
          },
          "why": "About 7.5 breaths a minute, 12 breaths."
        },
        {
          "level": 2,
          "bpm": 70,
          "pattern": {
            "id": "bpm.breath.l2",
            "kind": "pat.steady",
            "beats": 120
          },
          "why": "Slightly slower."
        },
        {
          "level": 3,
          "bpm": 66,
          "pattern": {
            "id": "bpm.breath.l3",
            "kind": "pat.steady",
            "beats": 120
          },
          "why": "Slower again."
        },
        {
          "level": 4,
          "bpm": 62,
          "pattern": {
            "id": "bpm.breath.l4",
            "kind": "pat.steady",
            "beats": 120
          },
          "why": "Approaching 6 a minute."
        },
        {
          "level": 5,
          "bpm": 60,
          "pattern": {
            "id": "bpm.breath.l5",
            "kind": "pat.steady",
            "beats": 120
          },
          "why": "About 6 breaths a minute (S4)."
        },
        {
          "level": 6,
          "bpm": 58,
          "pattern": {
            "id": "bpm.breath.l6",
            "kind": "pat.steady",
            "beats": 120
          },
          "why": "Slightly slower."
        },
        {
          "level": 7,
          "bpm": 55,
          "pattern": {
            "id": "bpm.breath.l7",
            "kind": "pat.steady",
            "beats": 120
          },
          "why": "About 5.5 a minute (S4); lowest default."
        }
      ],
      "links": {
        "task_ids": [
          "alt.sw.belly_breath",
          "sw.l1.reverse",
          "sw.l3.rest_day"
        ],
        "app_pairing_keys": [
          "belly_breath",
          "core_activation"
        ],
        "library_category_keys": [
          "Control",
          "Anal",
          "Prostate"
        ]
      }
    },
    {
      "id": "bpm.mobility",
      "optional": true,
      "title": "Hip and pelvic mobility (pairing)",
      "beat_means": "1 beat = one movement direction (e.g. tilt, return)",
      "range": {
        "min_bpm": 30,
        "max_bpm": 66
      },
      "easier_direction": "lower",
      "default_bpm": 36,
      "caps": {
        "max_step_per_level": 4,
        "max_change_per_week": 4
      },
      "tempo_basis": "design_default",
      "src": [],
      "tap_tempo": false,
      "levels": [
        {
          "level": 1,
          "bpm": 36,
          "pattern": {
            "id": "bpm.mobility.l1",
            "kind": "pat.steady",
            "beats": 40
          },
          "why": "Slow, small range."
        },
        {
          "level": 2,
          "bpm": 40,
          "pattern": {
            "id": "bpm.mobility.l2",
            "kind": "pat.steady",
            "beats": 40
          },
          "why": "Slightly quicker, same range."
        },
        {
          "level": 3,
          "bpm": 44,
          "pattern": {
            "id": "bpm.mobility.l3",
            "kind": "pat.steady",
            "beats": 40
          },
          "why": "Steady pace."
        },
        {
          "level": 4,
          "bpm": 48,
          "pattern": {
            "id": "bpm.mobility.l4",
            "kind": "pat.ramp_up",
            "start_bpm": 36,
            "end_bpm": 48,
            "over_beats": 16
          },
          "why": "Short ramp from the level-1 pace as a warm-up."
        },
        {
          "level": 5,
          "bpm": 52,
          "pattern": {
            "id": "bpm.mobility.l5",
            "kind": "pat.ramp_up",
            "start_bpm": 36,
            "end_bpm": 52,
            "over_beats": 16
          },
          "why": "Ramp, then steady."
        },
        {
          "level": 6,
          "bpm": 56,
          "pattern": {
            "id": "bpm.mobility.l6",
            "kind": "pat.ramp_up",
            "start_bpm": 36,
            "end_bpm": 56,
            "over_beats": 16
          },
          "why": "Ramp, then steady."
        },
        {
          "level": 7,
          "bpm": 60,
          "pattern": {
            "id": "bpm.mobility.l7",
            "kind": "pat.ramp_up",
            "start_bpm": 36,
            "end_bpm": 60,
            "over_beats": 16
          },
          "why": "Top default pace; range stays within comfort."
        }
      ],
      "links": {
        "task_ids": [
          "pg.l2.hip_flexor",
          "pg.l2.ninety_ninety",
          "pg.l2.glute_bridge",
          "fit.l1.mobility",
          "fit.l2.flow",
          "fit.l2.stretch"
        ],
        "app_pairing_keys": [
          "pelvic_tilt",
          "hip_circles",
          "hip_mobility",
          "hip_openers",
          "glute_bridge",
          "glute_activation"
        ],
        "library_category_keys": [
          "Positions"
        ]
      }
    },
    {
      "id": "bpm.oral_jaw",
      "optional": true,
      "title": "Jaw, lip and tongue exercises",
      "beat_means": "1 beat = one movement (open/close or one tongue/lip move)",
      "range": {
        "min_bpm": 30,
        "max_bpm": 96
      },
      "easier_direction": "lower",
      "default_bpm": 40,
      "caps": {
        "max_step_per_level": 6,
        "max_change_per_week": 6
      },
      "tempo_basis": "design_default",
      "src": [],
      "tap_tempo": true,
      "levels": [
        {
          "level": 1,
          "bpm": 40,
          "pattern": {
            "id": "bpm.oral_jaw.l1",
            "kind": "pat.steady",
            "beats": 32
          },
          "why": "Slow, relaxed jaw; small range."
        },
        {
          "level": 2,
          "bpm": 46,
          "pattern": {
            "id": "bpm.oral_jaw.l2",
            "kind": "pat.steady",
            "beats": 32
          },
          "why": "Slightly quicker."
        },
        {
          "level": 3,
          "bpm": 52,
          "pattern": {
            "id": "bpm.oral_jaw.l3",
            "kind": "pat.intervals",
            "work_beats": 16,
            "rest_beats": 8,
            "rounds": 3
          },
          "why": "Short work blocks with rest beats."
        },
        {
          "level": 4,
          "bpm": 58,
          "pattern": {
            "id": "bpm.oral_jaw.l4",
            "kind": "pat.intervals",
            "work_beats": 16,
            "rest_beats": 8,
            "rounds": 3
          },
          "why": "Same blocks, quicker."
        },
        {
          "level": 5,
          "bpm": 64,
          "pattern": {
            "id": "bpm.oral_jaw.l5",
            "kind": "pat.slow_fast",
            "slow_bpm": 52,
            "fast_bpm": 64,
            "beats_per_half": 16,
            "rounds": 3
          },
          "why": "Alternating slow and quicker rounds."
        },
        {
          "level": 6,
          "bpm": 70,
          "pattern": {
            "id": "bpm.oral_jaw.l6",
            "kind": "pat.slow_fast",
            "slow_bpm": 58,
            "fast_bpm": 70,
            "beats_per_half": 16,
            "rounds": 3
          },
          "why": "Quicker fast rounds."
        },
        {
          "level": 7,
          "bpm": 76,
          "pattern": {
            "id": "bpm.oral_jaw.l7",
            "kind": "pat.slow_fast",
            "slow_bpm": 64,
            "fast_bpm": 76,
            "beats_per_half": 16,
            "rounds": 3
          },
          "why": "Top default pace; stop at jaw discomfort or clicking."
        }
      ],
      "links": {
        "task_ids": [],
        "app_pairing_keys": [
          "jaw_relax",
          "neck_mobility"
        ],
        "library_category_keys": [
          "Oral"
        ]
      }
    },
    {
      "id": "bpm.library_rhythm",
      "optional": true,
      "title": "Library session rhythm (active intervals)",
      "beat_means": "1 beat = one movement cycle cue during Active intervals; silent during Pause",
      "range": {
        "min_bpm": 40,
        "max_bpm": 120
      },
      "easier_direction": "lower",
      "default_bpm": 50,
      "caps": {
        "max_step_per_level": 6,
        "max_change_per_week": 6
      },
      "tempo_basis": "design_default",
      "src": [],
      "tap_tempo": false,
      "levels": [
        {
          "level": 1,
          "bpm": 50,
          "pattern": {
            "id": "bpm.library_rhythm.l1",
            "kind": "pat.steady",
            "beats": 64
          },
          "why": "Slow steady cue."
        },
        {
          "level": 2,
          "bpm": 56,
          "pattern": {
            "id": "bpm.library_rhythm.l2",
            "kind": "pat.steady",
            "beats": 64
          },
          "why": "Slightly quicker."
        },
        {
          "level": 3,
          "bpm": 62,
          "pattern": {
            "id": "bpm.library_rhythm.l3",
            "kind": "pat.intervals",
            "work_beats": 32,
            "rest_beats": 16,
            "rounds": 3
          },
          "why": "Work and rest blocks counted in beats."
        },
        {
          "level": 4,
          "bpm": 68,
          "pattern": {
            "id": "bpm.library_rhythm.l4",
            "kind": "pat.intervals",
            "work_beats": 32,
            "rest_beats": 16,
            "rounds": 3
          },
          "why": "Same blocks, quicker."
        },
        {
          "level": 5,
          "bpm": 74,
          "pattern": {
            "id": "bpm.library_rhythm.l5",
            "kind": "pat.slow_fast",
            "slow_bpm": 58,
            "fast_bpm": 74,
            "beats_per_half": 32,
            "rounds": 3
          },
          "why": "Slow and quicker rounds."
        },
        {
          "level": 6,
          "bpm": 80,
          "pattern": {
            "id": "bpm.library_rhythm.l6",
            "kind": "pat.slow_fast",
            "slow_bpm": 64,
            "fast_bpm": 80,
            "beats_per_half": 32,
            "rounds": 3
          },
          "why": "Quicker fast rounds."
        },
        {
          "level": 7,
          "bpm": 86,
          "pattern": {
            "id": "bpm.library_rhythm.l7",
            "kind": "pat.slow_fast",
            "slow_bpm": 70,
            "fast_bpm": 86,
            "beats_per_half": 32,
            "rounds": 3
          },
          "why": "Top default pace."
        }
      ],
      "links": {
        "task_ids": [
          "sw.l3.timer"
        ],
        "app_pairing_keys": [],
        "library_category_keys": [
          "Hands",
          "Positions"
        ]
      },
      "note": "Work and rest are counted in beats. sw.l3.timer (paced session) templates in sexualwellness.timer_templates are already in beats: each row names its bpm_pattern (bpm.library_rhythm.l<n>), active_beats, pause_beats, rounds and cooldown_breaths; no conversion and no countdown. Content of each interval comes from the user's own entries."
    }
  ]
}
```

## Overview (BPM and pattern by level)

```json
{
  "block": "table",
  "id": "bpm.overview",
  "columns": [
    "type",
    "L1",
    "L2",
    "L3",
    "L4",
    "L5",
    "L6",
    "L7"
  ],
  "rows": [
    [
      "bpm.pf_quick",
      "36 steady",
      "40 steady",
      "44 steady",
      "48 steady",
      "54 ramp_up",
      "60 ramp_up",
      "66 ramp_up"
    ],
    [
      "bpm.pf_long",
      "60 intervals",
      "60 intervals",
      "60 intervals",
      "60 intervals",
      "60 intervals",
      "60 intervals",
      "60 intervals"
    ],
    [
      "bpm.reverse_relax",
      "72 steady",
      "68 steady",
      "64 steady",
      "60 steady",
      "60 steady",
      "57 steady",
      "55 steady"
    ],
    [
      "bpm.breath",
      "75 steady",
      "70 steady",
      "66 steady",
      "62 steady",
      "60 steady",
      "58 steady",
      "55 steady"
    ],
    [
      "bpm.mobility",
      "36 steady",
      "40 steady",
      "44 steady",
      "48 ramp_up",
      "52 ramp_up",
      "56 ramp_up",
      "60 ramp_up"
    ],
    [
      "bpm.oral_jaw",
      "40 steady",
      "46 steady",
      "52 intervals",
      "58 intervals",
      "64 slow_fast",
      "70 slow_fast",
      "76 slow_fast"
    ],
    [
      "bpm.library_rhythm",
      "50 steady",
      "56 steady",
      "62 intervals",
      "68 intervals",
      "74 slow_fast",
      "80 slow_fast",
      "86 slow_fast"
    ]
  ]
}
```

## Level source

```json
{
  "block": "table",
  "id": "bpm.level_source",
  "columns": [
    "source",
    "bpm_level"
  ],
  "rows": [
    [
      "user-library entry (data.source='user-library')",
      "clamp(progression level for the entry's category (progression.ts, 1..maxLevel=10), 1, 7); first session: the entry's own Progression (1-7)"
    ],
    [
      "content task (sexual track)",
      "track phase -> bpm level: 1->1, 2->3, 3->5, 4->7; the weekly cap smooths the jump"
    ],
    [
      "pairing exercise (pair.<key>)",
      "same level as the session it is paired with"
    ]
  ],
  "note": "Three level systems exist in the app: sexual track phases (seed max_phase 4; content README describes 5), user-library Progression 1-7 (parser clamp), and per-category progression levels 1-10. BPM levels follow the 1-7 library scale."
}
```

## Rules

```json
{
  "block": "table",
  "id": "bpm.rules",
  "rows": [
    {
      "rule": "optional",
      "detail": "The BPM player is optional and off by default. It takes no daily-plan slot unless the user adds it, never replaces a planned task, and never blocks phase advancement. Its logs feed progression only as described in game-modes.md (gm.progression_contribution)."
    },
    {
      "rule": "day_goal",
      "detail": "BPM is tied to the day's session goal: the first planned sexual-track item today. A user-library entry -> bpm.category_map[category] (first listed type), level from bpm.level_source; a content task -> the type whose links.task_ids contains it, level from the track phase. If nothing is planned: bpm.breath at the current level. BPM = saved preference for that exercise, else the level default (within the weekly cap)."
    },
    {
      "rule": "runs_until_stopped",
      "detail": "Everything runs by beats or rounds until the user stops it. Beat and round numbers in patterns are targets that are counted up and announced; when reached, the pattern repeats or the player continues steady until Stop."
    },
    {
      "rule": "default_lower_end",
      "detail": "New users start at level 1 = the easier end of each range (lower BPM; for breathing types the higher BPM, i.e. faster, easier breathing)."
    },
    {
      "rule": "caps",
      "detail": "Moving toward the harder end, the default BPM changes by at most caps.max_step_per_level between adjacent levels and caps.max_change_per_week within any 7 days. After a level-up the default walks toward the new target within the weekly cap."
    },
    {
      "rule": "deload",
      "detail": "If progression.ts reports a step-back (2 'not comfortable' in the last 3) or the user taps 'too fast', use the previous level's BPM for 7 days. After 14+ days with no session, restart at max(1, level - 2)."
    },
    {
      "rule": "fallback",
      "detail": "Unknown type, missing level or out-of-range value: bpm.breath level 1. Saved preferences outside a type's range are clamped on load."
    },
    {
      "rule": "safety",
      "detail": "Stop on pain or numbness. The sexual-wellness stop rule applies (stop at pain or discomfort); rest days (sw.l3.rest_day) and the caps above apply."
    },
    {
      "rule": "no_timer",
      "detail": "There is no countdown timer anywhere. The player shows beat and round counts only."
    }
  ]
}
```

## Library categories

```json
{
  "block": "table",
  "id": "bpm.category_map",
  "note": "Keys are the user's own library category values, matched exactly (case-sensitive) as the app does (service.ts compares data.category with ===). Keys only; no library text is used.",
  "rows": [
    {
      "category_key": "Control",
      "types": [
        "bpm.pf_quick",
        "bpm.pf_long",
        "bpm.breath"
      ]
    },
    {
      "category_key": "Oral",
      "types": [
        "bpm.oral_jaw"
      ]
    },
    {
      "category_key": "Positions",
      "types": [
        "bpm.mobility",
        "bpm.library_rhythm"
      ]
    },
    {
      "category_key": "Hands",
      "types": [
        "bpm.library_rhythm"
      ]
    },
    {
      "category_key": "Anal",
      "types": [
        "bpm.reverse_relax",
        "bpm.breath"
      ]
    },
    {
      "category_key": "Prostate",
      "types": [
        "bpm.reverse_relax",
        "bpm.breath"
      ]
    }
  ]
}
```

## Tap tempo

```json
{
  "block": "tap_tempo",
  "id": "bpm.tap_tempo",
  "types": [
    "bpm.oral_jaw"
  ],
  "applies_to": "exercises of type bpm.oral_jaw: user-library entries with category key 'Oral' (ids ul:<slug>) and pairing exercises pair.jaw_relax / pair.neck_mobility",
  "method": {
    "average_last_taps": {
      "min": 4,
      "max": 8,
      "default": 6,
      "step": 1,
      "configurable": true
    },
    "restart_rule": "a pause longer than 3x the current average interval starts a new tap sequence",
    "outlier_rule": "drop intervals more than 1.5x or less than 0.67x the median interval",
    "bpm": "round(60 / mean(remaining intervals in seconds))",
    "clamp": "to the type's range; if clamped, show the clamped value and 'outside range'",
    "save": "Save stores the result per exercise in bpm.preferences (source: tap)."
  },
  "manual": {
    "step_bpm": 2,
    "clamp": "to the type's range"
  }
}
```

## Saved preferences

```json
{
  "block": "bpm_preference_schema",
  "id": "bpm.preferences",
  "record": {
    "exercise_id": "content task id, ul:<slug> or pair.<key>",
    "bpm": "integer within the type's range",
    "source": "tap | manual | default",
    "set_at": "ISO datetime"
  },
  "rules": [
    "tap or manual overrides the level default for that exercise until the user resets it (reset deletes the record and returns to the default).",
    "Level-ups and deloads never overwrite a tap/manual record.",
    "When a level-up changes the default by 4 BPM or more, show one optional line: 'Level default is now N BPM (yours: M). Use it?' with Keep / Use.",
    "source 'default' records are not stored; they are computed."
  ],
  "example": [
    {
      "exercise_id": "pair.jaw_relax",
      "bpm": 52,
      "source": "tap",
      "set_at": "2026-11-29T21:00:00"
    }
  ]
}
```

## Sources

- [S1] NHS Dynamic Health (Sheffield): Pelvic floor exercises for men: https://dynamichealth.nhs.uk/help-and-advice/pelvic-health/pelvic-floor-exercises-for-men/
- [S2] Physiotutors: Reverse Kegels: https://www.physiotutors.com/reverse-kegels/
- [S4] Lehrer & Gevirtz (2014), Heart rate variability biofeedback: how and why does it work? Front. Psychol.: https://pmc.ncbi.nlm.nih.gov/articles/PMC4104929/

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "NHS Dynamic Health (Sheffield): Pelvic floor exercises for men",
      "url": "https://dynamichealth.nhs.uk/help-and-advice/pelvic-health/pelvic-floor-exercises-for-men/"
    },
    {
      "id": "S2",
      "title": "Physiotutors: Reverse Kegels",
      "url": "https://www.physiotutors.com/reverse-kegels/"
    },
    {
      "id": "S4",
      "title": "Lehrer & Gevirtz (2014), Heart rate variability biofeedback: how and why does it work? Front. Psychol.",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC4104929/"
    }
  ]
}
```
