# Achievements

Lightweight, local achievements across every track plus planning. Criteria are machine-checkable conditions on existing task ids, goal milestones or events (see ach.criteria_types and ach.events). Rewards only; nothing is lost. Adapted (non-explicit parts only) from the earlier GoonMode ideas: first session, on the beat, climber, weekly rhythm with rest allowed, explorer, welcome back.

```json
{
  "block": "programme",
  "id": "achievements",
  "track": "lifestyle",
  "title": "Achievements"
}
```

## Achievements

```json
{
  "block": "achievements",
  "achievements": [
    {
      "id": "ach.skin.first_week",
      "title": "Skincare: first full week",
      "track": "skincare",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.skincare_consistent",
        "milestone": "m1"
      },
      "tier": "bronze",
      "why": "Seven days of the basic routine in a row."
    },
    {
      "id": "ach.skin.patch_test",
      "title": "Patch test done",
      "track": "skincare",
      "criteria": {
        "type": "task_count",
        "task": "skin.l3.patch_test",
        "count": 1
      },
      "tier": "bronze",
      "why": "Safe start before any active."
    },
    {
      "id": "ach.skin.month",
      "title": "Skincare: 30 days",
      "track": "skincare",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.skincare_consistent",
        "milestone": "m2"
      },
      "tier": "silver",
      "why": "A month of logged routine."
    },
    {
      "id": "ach.hair.first_length",
      "title": "First length log",
      "track": "hair",
      "criteria": {
        "type": "task_count",
        "task": "hair.l1.length_log",
        "count": 1
      },
      "tier": "bronze",
      "why": "A starting point to measure growth from."
    },
    {
      "id": "ach.hair.heat_protect",
      "title": "Heat protection habit",
      "track": "hair",
      "criteria": {
        "type": "task_count",
        "task": "hair.l2.heat_protect",
        "count": 10
      },
      "tier": "bronze",
      "why": "Ten heat-styling days protected."
    },
    {
      "id": "ach.hair.ear_length",
      "title": "Ear length reached",
      "track": "hair",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.hair_shoulder",
        "milestone": "m1"
      },
      "tier": "silver",
      "why": "First length milestone."
    },
    {
      "id": "ach.bh.patch_test",
      "title": "Body-hair patch test",
      "track": "body-hair",
      "criteria": {
        "type": "task_count",
        "task": "bh.l3.patch",
        "count": 1
      },
      "tier": "bronze",
      "why": "Checked skin before using a cream."
    },
    {
      "id": "ach.bh.aftercare",
      "title": "Aftercare routine",
      "track": "body-hair",
      "criteria": {
        "type": "task_count",
        "task": "bh.l1.aftercare",
        "count": 10
      },
      "tier": "bronze",
      "why": "Ten sessions with aftercare."
    },
    {
      "id": "ach.bh.first_cycle",
      "title": "Full maintenance cycle",
      "track": "body-hair",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.smooth_maintenance",
        "milestone": "m1"
      },
      "tier": "silver",
      "why": "Every chosen area done once on schedule."
    },
    {
      "id": "ach.fit.first_session",
      "title": "First workout",
      "track": "fitness",
      "criteria": {
        "type": "event_count",
        "event": "fitness_session_logged",
        "count": 1
      },
      "tier": "bronze",
      "why": "The first logged session."
    },
    {
      "id": "ach.fit.mobility",
      "title": "Mobility habit",
      "track": "fitness",
      "criteria": {
        "type": "task_count",
        "task": "fit.l1.mobility",
        "count": 10
      },
      "tier": "bronze",
      "why": "Ten mobility sessions."
    },
    {
      "id": "ach.fit.active_week",
      "title": "150-minute week",
      "track": "fitness",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.active_150",
        "milestone": "m2"
      },
      "tier": "silver",
      "why": "One week at the NHS activity guideline."
    },
    {
      "id": "ach.fit.rest_days",
      "title": "Rest days kept",
      "track": "fitness",
      "criteria": {
        "type": "task_count",
        "task": "fit.l4.rest",
        "count": 4
      },
      "tier": "bronze",
      "why": "Recovery is part of training."
    },
    {
      "id": "ach.meal.plan_week",
      "title": "Meal plan week",
      "track": "meals",
      "criteria": {
        "type": "task_count",
        "task": "nut.l1.eat_plan",
        "count": 7
      },
      "tier": "bronze",
      "why": "Seven days of regular planned meals.",
      "hidden_if": "q.eating_disorder"
    },
    {
      "id": "ach.meal.five_a_day",
      "title": "Five a day",
      "track": "meals",
      "criteria": {
        "type": "task_count",
        "task": "nut.l2.veg",
        "count": 14
      },
      "tier": "bronze",
      "why": "Two weeks of fruit and veg logged.",
      "hidden_if": "q.eating_disorder"
    },
    {
      "id": "ach.meal.batch_prep",
      "title": "Batch prep",
      "track": "meals",
      "criteria": {
        "type": "task_count",
        "task": "nut.l3.prep",
        "count": 4
      },
      "tier": "silver",
      "why": "Four prep sessions.",
      "hidden_if": "q.eating_disorder"
    },
    {
      "id": "ach.pg.first_review",
      "title": "First walk review",
      "track": "posture-gait",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.posture_walk",
        "milestone": "m1"
      },
      "tier": "bronze",
      "why": "A first look at your walk on video."
    },
    {
      "id": "ach.pg.wall_stand",
      "title": "Wall stand habit",
      "track": "posture-gait",
      "criteria": {
        "type": "task_count",
        "task": "pg.l1.wall_stand",
        "count": 14
      },
      "tier": "bronze",
      "why": "Two weeks of the daily alignment check."
    },
    {
      "id": "ach.pg.month",
      "title": "Posture: 21 of 28 days",
      "track": "posture-gait",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.posture_walk",
        "milestone": "m2"
      },
      "tier": "silver",
      "why": "Regular practice over a month."
    },
    {
      "id": "ach.voice.baseline",
      "title": "Voice baseline recorded",
      "track": "voice",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.voice_softer",
        "milestone": "m1"
      },
      "tier": "bronze",
      "why": "A recording to compare against later."
    },
    {
      "id": "ach.voice.warmups",
      "title": "Warm-up habit",
      "track": "voice",
      "criteria": {
        "type": "task_count",
        "task": "voice.l1.warmup",
        "count": 14
      },
      "tier": "bronze",
      "why": "Fourteen warm-ups."
    },
    {
      "id": "ach.voice.compare",
      "title": "First monthly comparison",
      "track": "voice",
      "criteria": {
        "type": "task_count",
        "task": "voice.l5.monthly_compare",
        "count": 1
      },
      "tier": "silver",
      "why": "Listening back to track change."
    },
    {
      "id": "ach.style.inventory",
      "title": "Wardrobe inventory",
      "track": "style-makeup",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.capsule",
        "milestone": "m1"
      },
      "tier": "bronze",
      "why": "Knowing what you have."
    },
    {
      "id": "ach.style.palette",
      "title": "Palette chosen",
      "track": "style-makeup",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.capsule",
        "milestone": "m3"
      },
      "tier": "bronze",
      "why": "A colour base for next buys."
    },
    {
      "id": "ach.mk.first_look",
      "title": "First full look",
      "track": "style-makeup",
      "criteria": {
        "type": "task_any_count",
        "tasks": [
          "mk.l3.soft_look",
          "mk.l3.femboy_look"
        ],
        "count": 1
      },
      "tier": "silver",
      "why": "Combining the steps into one look."
    },
    {
      "id": "ach.mk.hygiene",
      "title": "Makeup hygiene check",
      "track": "style-makeup",
      "criteria": {
        "type": "task_count",
        "task": "mk.l4.hygiene",
        "count": 1
      },
      "tier": "bronze",
      "why": "Clean tools and in-date products."
    },
    {
      "id": "ach.decor.style",
      "title": "Room style chosen",
      "track": "decor",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.room_redo",
        "milestone": "m1"
      },
      "tier": "bronze",
      "why": "A direction for the room."
    },
    {
      "id": "ach.decor.reset",
      "title": "Evening reset habit",
      "track": "decor",
      "criteria": {
        "type": "task_count",
        "task": "decor.l1.reset",
        "count": 14
      },
      "tier": "bronze",
      "why": "Fourteen evening resets."
    },
    {
      "id": "ach.decor.project",
      "title": "First room project",
      "track": "decor",
      "criteria": {
        "type": "task_count",
        "task": "decor.l3.project",
        "count": 1
      },
      "tier": "silver",
      "why": "One finished project."
    },
    {
      "id": "ach.goal.first_milestone",
      "title": "First milestone",
      "track": "goals",
      "criteria": {
        "type": "milestones_reached",
        "goal": "any",
        "count": 1
      },
      "tier": "bronze",
      "why": "Any goal, any milestone."
    },
    {
      "id": "ach.goal.five_milestones",
      "title": "Five milestones",
      "track": "goals",
      "criteria": {
        "type": "milestones_reached",
        "goal": "any",
        "count": 5
      },
      "tier": "silver",
      "why": "Progress across goals."
    },
    {
      "id": "ach.goal.complete",
      "title": "Goal completed",
      "track": "goals",
      "criteria": {
        "type": "goal_completed",
        "goal": "any",
        "count": 1
      },
      "tier": "gold",
      "why": "All milestones of one goal reached."
    },
    {
      "id": "ach.sw.safety_first",
      "title": "Safety notes read",
      "track": "sexual",
      "criteria": {
        "type": "event_count",
        "event": "safety_notes_acknowledged",
        "count": 1
      },
      "tier": "bronze",
      "why": "Stop rule, rest days and gear care understood first."
    },
    {
      "id": "ach.sw.pelvic_floor_3wk",
      "title": "Pelvic floor: 21 days",
      "track": "sexual",
      "criteria": {
        "type": "goal_milestone",
        "goal": "goal.pelvic_floor",
        "milestone": "m1"
      },
      "tier": "silver",
      "why": "Three weeks of pelvic floor sets (the time NHS guidance gives for coordination gains)."
    },
    {
      "id": "ach.sw.gear_care",
      "title": "Gear care routine",
      "track": "sexual",
      "criteria": {
        "type": "task_count",
        "task": "sw.l1.gear_care",
        "count": 5
      },
      "tier": "bronze",
      "why": "Clean and store after use."
    },
    {
      "id": "ach.sw.rest_kept",
      "title": "Rest days kept",
      "track": "sexual",
      "criteria": {
        "type": "event_count",
        "event": "sexual_rest_rule_met_week",
        "count": 4
      },
      "tier": "bronze",
      "why": "Four weeks with at least 2 rest days."
    },
    {
      "id": "ach.gm.first_pb",
      "title": "First personal best",
      "track": "game-modes",
      "criteria": {
        "type": "event_count",
        "event": "personal_best_set",
        "count": 1
      },
      "tier": "bronze",
      "why": "A first recorded best hold (count-up stopwatch)."
    },
    {
      "id": "ach.gm.on_the_beat",
      "title": "On the beat",
      "track": "game-modes",
      "criteria": {
        "type": "event_count",
        "event": "game_mode_session_logged",
        "count": 1,
        "where": {
          "mode": "gm.keep_the_beat",
          "cleared": true
        }
      },
      "tier": "bronze",
      "why": "Cleared one Keep the Beat session."
    },
    {
      "id": "ach.gm.climber",
      "title": "Climber",
      "track": "game-modes",
      "criteria": {
        "type": "event_count",
        "event": "game_mode_session_logged",
        "count": 1,
        "where": {
          "mode": "gm.tower",
          "all_rounds": true
        }
      },
      "tier": "silver",
      "why": "Finished every round of a Tower."
    },
    {
      "id": "ach.gm.explorer",
      "title": "Explorer",
      "track": "game-modes",
      "criteria": {
        "type": "distinct_modes_logged",
        "modes": [
          "gm.keep_the_beat",
          "gm.hold_challenge",
          "gm.reach_the_count",
          "gm.max_hold",
          "gm.tower",
          "gm.daily_training"
        ],
        "count": 6
      },
      "tier": "silver",
      "why": "Tried every mode once."
    },
    {
      "id": "ach.plan.week_complete",
      "title": "Weekly plan completed",
      "track": "planning",
      "criteria": {
        "type": "event_count",
        "event": "weekly_plan_completed",
        "count": 1
      },
      "tier": "bronze",
      "why": "Every planned item in one week done or swapped."
    },
    {
      "id": "ach.plan.weekly_rhythm",
      "title": "Weekly rhythm",
      "track": "planning",
      "criteria": {
        "type": "weeks_with_logged_days",
        "track": "any",
        "days_per_week": 3,
        "weeks": 4
      },
      "tier": "silver",
      "why": "Four weeks with 3+ logged days; rest days are fine."
    },
    {
      "id": "ach.plan.cross_track",
      "title": "All tracks in one day",
      "track": "planning",
      "criteria": {
        "type": "all_enabled_tracks_logged_day",
        "count": 7
      },
      "tier": "silver",
      "why": "Seven days with something logged in every enabled track."
    },
    {
      "id": "ach.plan.welcome_back",
      "title": "Welcome back",
      "track": "planning",
      "criteria": {
        "type": "event_count",
        "event": "returned_after_gap",
        "count": 1,
        "where": {
          "min_gap_days": 14
        }
      },
      "tier": "bronze",
      "why": "Returning after a break counts."
    }
  ]
}
```

## Criteria types

```json
{
  "block": "table",
  "id": "ach.criteria_types",
  "rows": [
    {
      "type": "task_count",
      "fields": [
        "task",
        "count"
      ],
      "check": "completions of the task id >= count"
    },
    {
      "type": "task_any_count",
      "fields": [
        "tasks",
        "count"
      ],
      "check": "completions of any listed task >= count"
    },
    {
      "type": "goal_milestone",
      "fields": [
        "goal",
        "milestone"
      ],
      "check": "goals.ts evaluates the milestone as reached"
    },
    {
      "type": "milestones_reached",
      "fields": [
        "goal (any)",
        "count"
      ],
      "check": "reached milestones across goals >= count"
    },
    {
      "type": "goal_completed",
      "fields": [
        "goal (any)",
        "count"
      ],
      "check": "goals with all milestones reached >= count"
    },
    {
      "type": "event_count",
      "fields": [
        "event",
        "count",
        "where?"
      ],
      "check": "events (optionally filtered by payload fields) >= count"
    },
    {
      "type": "weeks_with_logged_days",
      "fields": [
        "track (or any)",
        "days_per_week",
        "weeks"
      ],
      "check": "ISO weeks (not necessarily consecutive) meeting days_per_week >= weeks"
    },
    {
      "type": "all_enabled_tracks_logged_day",
      "fields": [
        "count"
      ],
      "check": "days where every enabled track has >= 1 completion >= count"
    },
    {
      "type": "distinct_modes_logged",
      "fields": [
        "modes",
        "count"
      ],
      "check": "distinct listed modes with >= 1 game_mode_session_logged >= count"
    }
  ]
}
```

## Events

```json
{
  "block": "table",
  "id": "ach.events",
  "rows": [
    {
      "event": "fitness_session_logged",
      "status": "exists in content (frequency type event)"
    },
    {
      "event": "sexual_session_logged",
      "status": "exists in content (frequency type event)"
    },
    {
      "event": "game_mode_session_logged",
      "status": "new",
      "payload": [
        "mode",
        "level",
        "cleared",
        "all_rounds",
        "stopped_for_safety"
      ]
    },
    {
      "event": "safety_notes_acknowledged",
      "status": "new"
    },
    {
      "event": "personal_best_set",
      "status": "new",
      "payload": [
        "mode",
        "exercise_id",
        "best_hold_s"
      ]
    },
    {
      "event": "sexual_rest_rule_met_week",
      "status": "new",
      "payload": [
        "iso_week"
      ]
    },
    {
      "event": "weekly_plan_completed",
      "status": "new",
      "payload": [
        "iso_week"
      ]
    },
    {
      "event": "returned_after_gap",
      "status": "new",
      "payload": [
        "gap_days"
      ]
    }
  ]
}
```

## Rules

```json
{
  "block": "table",
  "id": "ach.rules",
  "rows": [
    {
      "rule": "rewards_only",
      "detail": "Achievements never expire, are never revoked, and missing one costs nothing. No streak-loss messages."
    },
    {
      "rule": "ed_safe",
      "detail": "No achievement rewards calorie restriction, weight or measurement loss, intake below target, or exceeding any cap. Achievements marked hidden_if q.eating_disorder are not shown when that answer is yes. The calorie floor and safety rules always apply."
    },
    {
      "rule": "no_grind",
      "detail": "2-4 per track, small counts; tiers bronze/silver/gold are labels only."
    },
    {
      "rule": "optional_tracks",
      "detail": "Achievements for a disabled track or optional module (makeup, game modes) are hidden until it is enabled."
    }
  ]
}
```
