# Game modes: oral and throat training (sexual track, optional)

Optional, opt-in oral/throat training modes inside the sexual track (oral relaxation, jaw and throat endurance, gag-reflex desensitisation), all on bpm.oral_jaw and the library category key Oral. Off and unscheduled by default; no daily-plan slot unless the user adds one; never block phase advancement. Holds use a count-up stopwatch with personal bests; there is no countdown anywhere. Breathing breaks between holds are mandatory; breathe through the nose and never hold the breath. Stop on pain, numbness, dizziness, bleeding or a strong gag. Hold caps, BPM ranges and progression steps are design defaults; gag-reflex guidance cites dental literature (G1-G4).

```json
{
  "block": "programme",
  "id": "game-modes",
  "track": "sexual",
  "title": "Game modes",
  "optional": true,
  "default_enabled": false,
  "scheduled_by_default": false
}
```

## Modes

```json
{
  "block": "modes",
  "modes": [
    {
      "id": "gm.keep_the_beat",
      "title": "Keep the Beat",
      "optional": true,
      "default_enabled": false,
      "scheduled_by_default": false,
      "summary": "Pick or tap a BPM and keep pace with the beat player.",
      "bpm_types": [
        "bpm.oral_jaw"
      ],
      "library_category_keys": [
        "Oral"
      ],
      "task_ids": [
        "sw.l1.gear_care",
        "sw.l2.hygiene",
        "sw.l3.rest_day"
      ],
      "session_criteria": "rounds_completed_at_pace >= rounds_target",
      "progression": {
        "advance_after_sessions": 3,
        "qualifying": "criteria met, comfort >= 4 of 5, no safety stop, on 3 different days",
        "max_level_step": 1,
        "min_days_between_level_ups": 3,
        "bad_day": "a session marked bad day or comfort <= 2 never counts toward advancing",
        "step_back": "any safety stop (pain, numbness, dizziness, bleeding, strong gag) or 2 'not comfortable' in the last 3 sessions -> next session one level lower (min 1)"
      },
      "why": "Pacing practice for oral relaxation and jaw endurance at a steady, chosen tempo.",
      "safety": {
        "note": "Stop on pain, numbness, dizziness, bleeding or a strong gag.",
        "breathing": "Breathing breaks are mandatory: rest between every hold (at least min_rest_breaths calm nose breaths, and at least as long as the last hold on the count-up). Breathe through the nose throughout; never hold the breath.",
        "gag_progression": "gm.gag_guidance applies: small steps over days, stop before a strong gag, never force, no progression on a bad day, step back after discomfort, not straight after eating.",
        "hygiene": "Only body-safe training aids, cleaned before and after use (sexualwellness.gear_care, sw.l1.gear_care, sw.l2.hygiene).",
        "rest_days": "sw.l3.rest_day applies: at least 2 days a week without game sessions.",
        "caps": "Per-level hold caps and BPM ranges below; the app never targets above them."
      },
      "levels": [
        {
          "level": 1,
          "bpm": {
            "min_bpm": 34,
            "default_bpm": 40,
            "max_bpm": 46
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 5,
          "session_hold_total_cap_s": 30,
          "max_holds": 5,
          "min_rest_breaths": 5,
          "rounds_target": 2,
          "beats_per_round": 16,
          "on_pace_window_beat_fraction": 0.35,
          "round_at_pace_rate": 0.7,
          "why": "Keep pace with the beat at about 40 BPM (or a tapped BPM within the level range); a round counts at pace when 70% of cues fall within ±35% of a beat."
        },
        {
          "level": 2,
          "bpm": {
            "min_bpm": 40,
            "default_bpm": 46,
            "max_bpm": 52
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 8,
          "session_hold_total_cap_s": 45,
          "max_holds": 6,
          "min_rest_breaths": 5,
          "rounds_target": 3,
          "beats_per_round": 16,
          "on_pace_window_beat_fraction": 0.3,
          "round_at_pace_rate": 0.7,
          "why": "Keep pace with the beat at about 46 BPM (or a tapped BPM within the level range); a round counts at pace when 70% of cues fall within ±30% of a beat."
        },
        {
          "level": 3,
          "bpm": {
            "min_bpm": 46,
            "default_bpm": 52,
            "max_bpm": 58
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 10,
          "session_hold_total_cap_s": 60,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "rounds_target": 4,
          "beats_per_round": 16,
          "on_pace_window_beat_fraction": 0.25,
          "round_at_pace_rate": 0.7,
          "why": "Keep pace with the beat at about 52 BPM (or a tapped BPM within the level range); a round counts at pace when 70% of cues fall within ±25% of a beat."
        },
        {
          "level": 4,
          "bpm": {
            "min_bpm": 52,
            "default_bpm": 58,
            "max_bpm": 64
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 15,
          "session_hold_total_cap_s": 90,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "rounds_target": 5,
          "beats_per_round": 24,
          "on_pace_window_beat_fraction": 0.2,
          "round_at_pace_rate": 0.7,
          "why": "Keep pace with the beat at about 58 BPM (or a tapped BPM within the level range); a round counts at pace when 70% of cues fall within ±20% of a beat."
        },
        {
          "level": 5,
          "bpm": {
            "min_bpm": 58,
            "default_bpm": 64,
            "max_bpm": 70
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 20,
          "session_hold_total_cap_s": 120,
          "max_holds": 10,
          "min_rest_breaths": 4,
          "rounds_target": 6,
          "beats_per_round": 24,
          "on_pace_window_beat_fraction": 0.17,
          "round_at_pace_rate": 0.7,
          "why": "Keep pace with the beat at about 64 BPM (or a tapped BPM within the level range); a round counts at pace when 70% of cues fall within ±17% of a beat."
        },
        {
          "level": 6,
          "bpm": {
            "min_bpm": 64,
            "default_bpm": 70,
            "max_bpm": 76
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 25,
          "session_hold_total_cap_s": 150,
          "max_holds": 10,
          "min_rest_breaths": 3,
          "rounds_target": 7,
          "beats_per_round": 24,
          "on_pace_window_beat_fraction": 0.14,
          "round_at_pace_rate": 0.7,
          "why": "Keep pace with the beat at about 70 BPM (or a tapped BPM within the level range); a round counts at pace when 70% of cues fall within ±14% of a beat."
        },
        {
          "level": 7,
          "bpm": {
            "min_bpm": 70,
            "default_bpm": 76,
            "max_bpm": 82
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 30,
          "session_hold_total_cap_s": 180,
          "max_holds": 12,
          "min_rest_breaths": 3,
          "rounds_target": 8,
          "beats_per_round": 24,
          "on_pace_window_beat_fraction": 0.12,
          "round_at_pace_rate": 0.7,
          "why": "Keep pace with the beat at about 76 BPM (or a tapped BPM within the level range); a round counts at pace when 70% of cues fall within ±12% of a beat."
        }
      ]
    },
    {
      "id": "gm.hold_challenge",
      "title": "Hold Challenge",
      "optional": true,
      "default_enabled": false,
      "scheduled_by_default": false,
      "summary": "Holds reduce a target total; progress shows what is left.",
      "bpm_types": [
        "bpm.oral_jaw"
      ],
      "library_category_keys": [
        "Oral"
      ],
      "task_ids": [
        "sw.l1.gear_care",
        "sw.l2.hygiene",
        "sw.l3.rest_day"
      ],
      "session_criteria": "counted hold total >= target_total_s with no safety stop",
      "progression": {
        "advance_after_sessions": 3,
        "qualifying": "criteria met, comfort >= 4 of 5, no safety stop, on 3 different days",
        "max_level_step": 1,
        "min_days_between_level_ups": 3,
        "bad_day": "a session marked bad day or comfort <= 2 never counts toward advancing",
        "step_back": "any safety stop (pain, numbness, dizziness, bleeding, strong gag) or 2 'not comfortable' in the last 3 sessions -> next session one level lower (min 1)"
      },
      "why": "Endurance built from several short holds with breaks, rather than one long one.",
      "safety": {
        "note": "Stop on pain, numbness, dizziness, bleeding or a strong gag.",
        "breathing": "Breathing breaks are mandatory: rest between every hold (at least min_rest_breaths calm nose breaths, and at least as long as the last hold on the count-up). Breathe through the nose throughout; never hold the breath.",
        "gag_progression": "gm.gag_guidance applies: small steps over days, stop before a strong gag, never force, no progression on a bad day, step back after discomfort, not straight after eating.",
        "hygiene": "Only body-safe training aids, cleaned before and after use (sexualwellness.gear_care, sw.l1.gear_care, sw.l2.hygiene).",
        "rest_days": "sw.l3.rest_day applies: at least 2 days a week without game sessions.",
        "caps": "Per-level hold caps and BPM ranges below; the app never targets above them."
      },
      "levels": [
        {
          "level": 1,
          "bpm": {
            "min_bpm": 34,
            "default_bpm": 40,
            "max_bpm": 46
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 5,
          "session_hold_total_cap_s": 30,
          "max_holds": 5,
          "min_rest_breaths": 5,
          "target_total_s": 20,
          "lead_in_s": 3,
          "progress_display": "remaining target total (target_total_s minus counted hold time), shown as progress; no clock counting down",
          "why": "Each counted hold reduces the target total; the first 3 s of each hold are a lead-in and do not count. Holds stay at or under the level cap with breathing breaks between."
        },
        {
          "level": 2,
          "bpm": {
            "min_bpm": 40,
            "default_bpm": 46,
            "max_bpm": 52
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 8,
          "session_hold_total_cap_s": 45,
          "max_holds": 6,
          "min_rest_breaths": 5,
          "target_total_s": 35,
          "lead_in_s": 3,
          "progress_display": "remaining target total (target_total_s minus counted hold time), shown as progress; no clock counting down",
          "why": "Each counted hold reduces the target total; the first 3 s of each hold are a lead-in and do not count. Holds stay at or under the level cap with breathing breaks between."
        },
        {
          "level": 3,
          "bpm": {
            "min_bpm": 46,
            "default_bpm": 52,
            "max_bpm": 58
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 10,
          "session_hold_total_cap_s": 60,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "target_total_s": 50,
          "lead_in_s": 3,
          "progress_display": "remaining target total (target_total_s minus counted hold time), shown as progress; no clock counting down",
          "why": "Each counted hold reduces the target total; the first 3 s of each hold are a lead-in and do not count. Holds stay at or under the level cap with breathing breaks between."
        },
        {
          "level": 4,
          "bpm": {
            "min_bpm": 52,
            "default_bpm": 58,
            "max_bpm": 64
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 15,
          "session_hold_total_cap_s": 90,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "target_total_s": 75,
          "lead_in_s": 3,
          "progress_display": "remaining target total (target_total_s minus counted hold time), shown as progress; no clock counting down",
          "why": "Each counted hold reduces the target total; the first 3 s of each hold are a lead-in and do not count. Holds stay at or under the level cap with breathing breaks between."
        },
        {
          "level": 5,
          "bpm": {
            "min_bpm": 58,
            "default_bpm": 64,
            "max_bpm": 70
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 20,
          "session_hold_total_cap_s": 120,
          "max_holds": 10,
          "min_rest_breaths": 4,
          "target_total_s": 100,
          "lead_in_s": 3,
          "progress_display": "remaining target total (target_total_s minus counted hold time), shown as progress; no clock counting down",
          "why": "Each counted hold reduces the target total; the first 3 s of each hold are a lead-in and do not count. Holds stay at or under the level cap with breathing breaks between."
        },
        {
          "level": 6,
          "bpm": {
            "min_bpm": 64,
            "default_bpm": 70,
            "max_bpm": 76
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 25,
          "session_hold_total_cap_s": 150,
          "max_holds": 10,
          "min_rest_breaths": 3,
          "target_total_s": 125,
          "lead_in_s": 3,
          "progress_display": "remaining target total (target_total_s minus counted hold time), shown as progress; no clock counting down",
          "why": "Each counted hold reduces the target total; the first 3 s of each hold are a lead-in and do not count. Holds stay at or under the level cap with breathing breaks between."
        },
        {
          "level": 7,
          "bpm": {
            "min_bpm": 70,
            "default_bpm": 76,
            "max_bpm": 82
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 30,
          "session_hold_total_cap_s": 180,
          "max_holds": 12,
          "min_rest_breaths": 3,
          "target_total_s": 150,
          "lead_in_s": 3,
          "progress_display": "remaining target total (target_total_s minus counted hold time), shown as progress; no clock counting down",
          "why": "Each counted hold reduces the target total; the first 3 s of each hold are a lead-in and do not count. Holds stay at or under the level cap with breathing breaks between."
        }
      ]
    },
    {
      "id": "gm.reach_the_count",
      "title": "Reach the Count",
      "optional": true,
      "default_enabled": false,
      "scheduled_by_default": false,
      "summary": "Hit a target rep count, with optional short holds per rep.",
      "bpm_types": [
        "bpm.oral_jaw"
      ],
      "library_category_keys": [
        "Oral"
      ],
      "task_ids": [
        "sw.l1.gear_care",
        "sw.l2.hygiene",
        "sw.l3.rest_day"
      ],
      "session_criteria": "reps >= target_reps",
      "progression": {
        "advance_after_sessions": 3,
        "qualifying": "criteria met, comfort >= 4 of 5, no safety stop, on 3 different days",
        "max_level_step": 1,
        "min_days_between_level_ups": 3,
        "bad_day": "a session marked bad day or comfort <= 2 never counts toward advancing",
        "step_back": "any safety stop (pain, numbness, dizziness, bleeding, strong gag) or 2 'not comfortable' in the last 3 sessions -> next session one level lower (min 1)"
      },
      "why": "A visible rep target gives a finish line without a clock.",
      "safety": {
        "note": "Stop on pain, numbness, dizziness, bleeding or a strong gag.",
        "breathing": "Breathing breaks are mandatory: rest between every hold (at least min_rest_breaths calm nose breaths, and at least as long as the last hold on the count-up). Breathe through the nose throughout; never hold the breath.",
        "gag_progression": "gm.gag_guidance applies: small steps over days, stop before a strong gag, never force, no progression on a bad day, step back after discomfort, not straight after eating.",
        "hygiene": "Only body-safe training aids, cleaned before and after use (sexualwellness.gear_care, sw.l1.gear_care, sw.l2.hygiene).",
        "rest_days": "sw.l3.rest_day applies: at least 2 days a week without game sessions.",
        "caps": "Per-level hold caps and BPM ranges below; the app never targets above them."
      },
      "levels": [
        {
          "level": 1,
          "bpm": {
            "min_bpm": 34,
            "default_bpm": 40,
            "max_bpm": 46
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 5,
          "session_hold_total_cap_s": 30,
          "max_holds": 5,
          "min_rest_breaths": 5,
          "target_reps": 8,
          "optional_per_rep_hold_s": {
            "min": 0,
            "max": 2,
            "default": 0,
            "note": "per-rep holds count toward session_hold_total_cap_s (not max_holds); one calm nose breath between reps"
          },
          "why": "Reach the rep count at the level pace; an optional short hold per rep stays within the session total cap."
        },
        {
          "level": 2,
          "bpm": {
            "min_bpm": 40,
            "default_bpm": 46,
            "max_bpm": 52
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 8,
          "session_hold_total_cap_s": 45,
          "max_holds": 6,
          "min_rest_breaths": 5,
          "target_reps": 10,
          "optional_per_rep_hold_s": {
            "min": 0,
            "max": 2,
            "default": 0,
            "note": "per-rep holds count toward session_hold_total_cap_s (not max_holds); one calm nose breath between reps"
          },
          "why": "Reach the rep count at the level pace; an optional short hold per rep stays within the session total cap."
        },
        {
          "level": 3,
          "bpm": {
            "min_bpm": 46,
            "default_bpm": 52,
            "max_bpm": 58
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 10,
          "session_hold_total_cap_s": 60,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "target_reps": 12,
          "optional_per_rep_hold_s": {
            "min": 0,
            "max": 3,
            "default": 0,
            "note": "per-rep holds count toward session_hold_total_cap_s (not max_holds); one calm nose breath between reps"
          },
          "why": "Reach the rep count at the level pace; an optional short hold per rep stays within the session total cap."
        },
        {
          "level": 4,
          "bpm": {
            "min_bpm": 52,
            "default_bpm": 58,
            "max_bpm": 64
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 15,
          "session_hold_total_cap_s": 90,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "target_reps": 16,
          "optional_per_rep_hold_s": {
            "min": 0,
            "max": 3,
            "default": 0,
            "note": "per-rep holds count toward session_hold_total_cap_s (not max_holds); one calm nose breath between reps"
          },
          "why": "Reach the rep count at the level pace; an optional short hold per rep stays within the session total cap."
        },
        {
          "level": 5,
          "bpm": {
            "min_bpm": 58,
            "default_bpm": 64,
            "max_bpm": 70
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 20,
          "session_hold_total_cap_s": 120,
          "max_holds": 10,
          "min_rest_breaths": 4,
          "target_reps": 20,
          "optional_per_rep_hold_s": {
            "min": 0,
            "max": 4,
            "default": 0,
            "note": "per-rep holds count toward session_hold_total_cap_s (not max_holds); one calm nose breath between reps"
          },
          "why": "Reach the rep count at the level pace; an optional short hold per rep stays within the session total cap."
        },
        {
          "level": 6,
          "bpm": {
            "min_bpm": 64,
            "default_bpm": 70,
            "max_bpm": 76
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 25,
          "session_hold_total_cap_s": 150,
          "max_holds": 10,
          "min_rest_breaths": 3,
          "target_reps": 25,
          "optional_per_rep_hold_s": {
            "min": 0,
            "max": 4,
            "default": 0,
            "note": "per-rep holds count toward session_hold_total_cap_s (not max_holds); one calm nose breath between reps"
          },
          "why": "Reach the rep count at the level pace; an optional short hold per rep stays within the session total cap."
        },
        {
          "level": 7,
          "bpm": {
            "min_bpm": 70,
            "default_bpm": 76,
            "max_bpm": 82
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 30,
          "session_hold_total_cap_s": 180,
          "max_holds": 12,
          "min_rest_breaths": 3,
          "target_reps": 30,
          "optional_per_rep_hold_s": {
            "min": 0,
            "max": 5,
            "default": 0,
            "note": "per-rep holds count toward session_hold_total_cap_s (not max_holds); one calm nose breath between reps"
          },
          "why": "Reach the rep count at the level pace; an optional short hold per rep stays within the session total cap."
        }
      ]
    },
    {
      "id": "gm.max_hold",
      "title": "Max Hold",
      "optional": true,
      "default_enabled": false,
      "scheduled_by_default": false,
      "summary": "Longest single hold, tracked as a personal best.",
      "bpm_types": [
        "bpm.oral_jaw"
      ],
      "library_category_keys": [
        "Oral"
      ],
      "task_ids": [
        "sw.l1.gear_care",
        "sw.l2.hygiene",
        "sw.l3.rest_day"
      ],
      "session_criteria": "one attempt reaches the session target or a new personal best",
      "progression": {
        "advance_after_sessions": 3,
        "qualifying": "criteria met, comfort >= 4 of 5, no safety stop, on 3 different days",
        "max_level_step": 1,
        "min_days_between_level_ups": 3,
        "bad_day": "a session marked bad day or comfort <= 2 never counts toward advancing",
        "step_back": "any safety stop (pain, numbness, dizziness, bleeding, strong gag) or 2 'not comfortable' in the last 3 sessions -> next session one level lower (min 1)"
      },
      "why": "Small capped steps past a personal best keep progress gradual.",
      "safety": {
        "note": "Stop on pain, numbness, dizziness, bleeding or a strong gag.",
        "breathing": "Breathing breaks are mandatory: rest between every hold (at least min_rest_breaths calm nose breaths, and at least as long as the last hold on the count-up). Breathe through the nose throughout; never hold the breath.",
        "gag_progression": "gm.gag_guidance applies: small steps over days, stop before a strong gag, never force, no progression on a bad day, step back after discomfort, not straight after eating.",
        "hygiene": "Only body-safe training aids, cleaned before and after use (sexualwellness.gear_care, sw.l1.gear_care, sw.l2.hygiene).",
        "rest_days": "sw.l3.rest_day applies: at least 2 days a week without game sessions.",
        "caps": "Per-level hold caps and BPM ranges below; the app never targets above them."
      },
      "levels": [
        {
          "level": 1,
          "bpm": {
            "min_bpm": 34,
            "default_bpm": 40,
            "max_bpm": 46
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 5,
          "session_hold_total_cap_s": 30,
          "max_holds": 5,
          "min_rest_breaths": 5,
          "attempts": 3,
          "lead_in_s": 3,
          "target": "min(personal best + max_pb_increment_s, hold_cap_s)",
          "max_pb_increment_s": 2,
          "why": "One longest hold per attempt on a count-up stopwatch; the target is a small capped step past your best and never above the level cap."
        },
        {
          "level": 2,
          "bpm": {
            "min_bpm": 40,
            "default_bpm": 46,
            "max_bpm": 52
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 8,
          "session_hold_total_cap_s": 45,
          "max_holds": 6,
          "min_rest_breaths": 5,
          "attempts": 3,
          "lead_in_s": 3,
          "target": "min(personal best + max_pb_increment_s, hold_cap_s)",
          "max_pb_increment_s": 2,
          "why": "One longest hold per attempt on a count-up stopwatch; the target is a small capped step past your best and never above the level cap."
        },
        {
          "level": 3,
          "bpm": {
            "min_bpm": 46,
            "default_bpm": 52,
            "max_bpm": 58
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 10,
          "session_hold_total_cap_s": 60,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "attempts": 3,
          "lead_in_s": 3,
          "target": "min(personal best + max_pb_increment_s, hold_cap_s)",
          "max_pb_increment_s": 2,
          "why": "One longest hold per attempt on a count-up stopwatch; the target is a small capped step past your best and never above the level cap."
        },
        {
          "level": 4,
          "bpm": {
            "min_bpm": 52,
            "default_bpm": 58,
            "max_bpm": 64
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 15,
          "session_hold_total_cap_s": 90,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "attempts": 3,
          "lead_in_s": 3,
          "target": "min(personal best + max_pb_increment_s, hold_cap_s)",
          "max_pb_increment_s": 3,
          "why": "One longest hold per attempt on a count-up stopwatch; the target is a small capped step past your best and never above the level cap."
        },
        {
          "level": 5,
          "bpm": {
            "min_bpm": 58,
            "default_bpm": 64,
            "max_bpm": 70
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 20,
          "session_hold_total_cap_s": 120,
          "max_holds": 10,
          "min_rest_breaths": 4,
          "attempts": 3,
          "lead_in_s": 3,
          "target": "min(personal best + max_pb_increment_s, hold_cap_s)",
          "max_pb_increment_s": 3,
          "why": "One longest hold per attempt on a count-up stopwatch; the target is a small capped step past your best and never above the level cap."
        },
        {
          "level": 6,
          "bpm": {
            "min_bpm": 64,
            "default_bpm": 70,
            "max_bpm": 76
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 25,
          "session_hold_total_cap_s": 150,
          "max_holds": 10,
          "min_rest_breaths": 3,
          "attempts": 3,
          "lead_in_s": 3,
          "target": "min(personal best + max_pb_increment_s, hold_cap_s)",
          "max_pb_increment_s": 3,
          "why": "One longest hold per attempt on a count-up stopwatch; the target is a small capped step past your best and never above the level cap."
        },
        {
          "level": 7,
          "bpm": {
            "min_bpm": 70,
            "default_bpm": 76,
            "max_bpm": 82
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 30,
          "session_hold_total_cap_s": 180,
          "max_holds": 12,
          "min_rest_breaths": 3,
          "attempts": 3,
          "lead_in_s": 3,
          "target": "min(personal best + max_pb_increment_s, hold_cap_s)",
          "max_pb_increment_s": 3,
          "why": "One longest hold per attempt on a count-up stopwatch; the target is a small capped step past your best and never above the level cap."
        }
      ],
      "replaces": "gm.hold_longer"
    },
    {
      "id": "gm.tower",
      "title": "Tower",
      "optional": true,
      "default_enabled": false,
      "scheduled_by_default": false,
      "summary": "Escalating hold durations floor by floor.",
      "bpm_types": [
        "bpm.oral_jaw"
      ],
      "library_category_keys": [
        "Oral"
      ],
      "task_ids": [
        "sw.l1.gear_care",
        "sw.l2.hygiene",
        "sw.l3.rest_day"
      ],
      "session_criteria": "all floors completed",
      "progression": {
        "advance_after_sessions": 3,
        "qualifying": "criteria met, comfort >= 4 of 5, no safety stop, on 3 different days",
        "max_level_step": 1,
        "min_days_between_level_ups": 3,
        "bad_day": "a session marked bad day or comfort <= 2 never counts toward advancing",
        "step_back": "any safety stop (pain, numbness, dizziness, bleeding, strong gag) or 2 'not comfortable' in the last 3 sessions -> next session one level lower (min 1)"
      },
      "why": "Gradual escalation within the level cap, as in graded exposure (gm.gag_guidance).",
      "safety": {
        "note": "Stop on pain, numbness, dizziness, bleeding or a strong gag.",
        "breathing": "Breathing breaks are mandatory: rest between every hold (at least min_rest_breaths calm nose breaths, and at least as long as the last hold on the count-up). Breathe through the nose throughout; never hold the breath.",
        "gag_progression": "gm.gag_guidance applies: small steps over days, stop before a strong gag, never force, no progression on a bad day, step back after discomfort, not straight after eating.",
        "hygiene": "Only body-safe training aids, cleaned before and after use (sexualwellness.gear_care, sw.l1.gear_care, sw.l2.hygiene).",
        "rest_days": "sw.l3.rest_day applies: at least 2 days a week without game sessions.",
        "caps": "Per-level hold caps and BPM ranges below; the app never targets above them."
      },
      "levels": [
        {
          "level": 1,
          "bpm": {
            "min_bpm": 34,
            "default_bpm": 40,
            "max_bpm": 46
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 5,
          "session_hold_total_cap_s": 30,
          "max_holds": 5,
          "min_rest_breaths": 5,
          "floors": 3,
          "floor_holds_s": [
            2,
            3,
            4
          ],
          "lead_in_s": 3,
          "why": "Each floor is a slightly longer hold, with a breathing break between floors; the top floor stays under the level cap."
        },
        {
          "level": 2,
          "bpm": {
            "min_bpm": 40,
            "default_bpm": 46,
            "max_bpm": 52
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 8,
          "session_hold_total_cap_s": 45,
          "max_holds": 6,
          "min_rest_breaths": 5,
          "floors": 4,
          "floor_holds_s": [
            2,
            3,
            4,
            5
          ],
          "lead_in_s": 3,
          "why": "Each floor is a slightly longer hold, with a breathing break between floors; the top floor stays under the level cap."
        },
        {
          "level": 3,
          "bpm": {
            "min_bpm": 46,
            "default_bpm": 52,
            "max_bpm": 58
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 10,
          "session_hold_total_cap_s": 60,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "floors": 5,
          "floor_holds_s": [
            2,
            3,
            4,
            5,
            6
          ],
          "lead_in_s": 3,
          "why": "Each floor is a slightly longer hold, with a breathing break between floors; the top floor stays under the level cap."
        },
        {
          "level": 4,
          "bpm": {
            "min_bpm": 52,
            "default_bpm": 58,
            "max_bpm": 64
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 15,
          "session_hold_total_cap_s": 90,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "floors": 5,
          "floor_holds_s": [
            2,
            4,
            6,
            8,
            10
          ],
          "lead_in_s": 3,
          "why": "Each floor is a slightly longer hold, with a breathing break between floors; the top floor stays under the level cap."
        },
        {
          "level": 5,
          "bpm": {
            "min_bpm": 58,
            "default_bpm": 64,
            "max_bpm": 70
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 20,
          "session_hold_total_cap_s": 120,
          "max_holds": 10,
          "min_rest_breaths": 4,
          "floors": 6,
          "floor_holds_s": [
            2,
            4,
            6,
            8,
            10,
            12
          ],
          "lead_in_s": 3,
          "why": "Each floor is a slightly longer hold, with a breathing break between floors; the top floor stays under the level cap."
        },
        {
          "level": 6,
          "bpm": {
            "min_bpm": 64,
            "default_bpm": 70,
            "max_bpm": 76
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 25,
          "session_hold_total_cap_s": 150,
          "max_holds": 10,
          "min_rest_breaths": 3,
          "floors": 6,
          "floor_holds_s": [
            2,
            5,
            8,
            11,
            14,
            17
          ],
          "lead_in_s": 3,
          "why": "Each floor is a slightly longer hold, with a breathing break between floors; the top floor stays under the level cap."
        },
        {
          "level": 7,
          "bpm": {
            "min_bpm": 70,
            "default_bpm": 76,
            "max_bpm": 82
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 30,
          "session_hold_total_cap_s": 180,
          "max_holds": 12,
          "min_rest_breaths": 3,
          "floors": 7,
          "floor_holds_s": [
            2,
            6,
            10,
            14,
            18,
            22,
            26
          ],
          "lead_in_s": 3,
          "why": "Each floor is a slightly longer hold, with a breathing break between floors; the top floor stays under the level cap."
        }
      ]
    },
    {
      "id": "gm.daily_training",
      "title": "Daily Training",
      "optional": true,
      "default_enabled": false,
      "scheduled_by_default": false,
      "summary": "A short mixed plan that changes daily.",
      "bpm_types": [
        "bpm.oral_jaw"
      ],
      "library_category_keys": [
        "Oral"
      ],
      "task_ids": [
        "sw.l1.gear_care",
        "sw.l2.hygiene",
        "sw.l3.rest_day"
      ],
      "session_criteria": "all blocks completed",
      "progression": {
        "advance_after_sessions": 3,
        "qualifying": "criteria met, comfort >= 4 of 5, no safety stop, on 3 different days",
        "max_level_step": 1,
        "min_days_between_level_ups": 3,
        "bad_day": "a session marked bad day or comfort <= 2 never counts toward advancing",
        "step_back": "any safety stop (pain, numbness, dizziness, bleeding, strong gag) or 2 'not comfortable' in the last 3 sessions -> next session one level lower (min 1)"
      },
      "why": "Variety with a fixed structure: relaxation first and last, about 5-10 minutes estimated.",
      "safety": {
        "note": "Stop on pain, numbness, dizziness, bleeding or a strong gag.",
        "breathing": "Breathing breaks are mandatory: rest between every hold (at least min_rest_breaths calm nose breaths, and at least as long as the last hold on the count-up). Breathe through the nose throughout; never hold the breath.",
        "gag_progression": "gm.gag_guidance applies: small steps over days, stop before a strong gag, never force, no progression on a bad day, step back after discomfort, not straight after eating.",
        "hygiene": "Only body-safe training aids, cleaned before and after use (sexualwellness.gear_care, sw.l1.gear_care, sw.l2.hygiene).",
        "rest_days": "sw.l3.rest_day applies: at least 2 days a week without game sessions.",
        "caps": "Per-level hold caps and BPM ranges below; the app never targets above them."
      },
      "levels": [
        {
          "level": 1,
          "bpm": {
            "min_bpm": 34,
            "default_bpm": 40,
            "max_bpm": 46
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 5,
          "session_hold_total_cap_s": 30,
          "max_holds": 5,
          "min_rest_breaths": 5,
          "blocks_pool": [
            "relax_jaw (steady, 40 beats at level pace)",
            "keep_the_beat (2 rounds)",
            "reach_the_count (half target)",
            "hold_set (holds within cap)",
            "tower (3 floors)"
          ],
          "plan_rule": "always relax_jaw first and last; pick 2 middle blocks from the pool with a deterministic seed = hash(YYYY-MM-DD); same date -> same plan",
          "hold_budget_s": 20,
          "estimated_minutes": 6.3,
          "why": "A short mixed plan that changes daily; counted in beats, reps and holds, with minutes shown only as an estimate."
        },
        {
          "level": 2,
          "bpm": {
            "min_bpm": 40,
            "default_bpm": 46,
            "max_bpm": 52
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 8,
          "session_hold_total_cap_s": 45,
          "max_holds": 6,
          "min_rest_breaths": 5,
          "blocks_pool": [
            "relax_jaw (steady, 40 beats at level pace)",
            "keep_the_beat (2 rounds)",
            "reach_the_count (half target)",
            "hold_set (holds within cap)",
            "tower (3 floors)"
          ],
          "plan_rule": "always relax_jaw first and last; pick 2 middle blocks from the pool with a deterministic seed = hash(YYYY-MM-DD); same date -> same plan",
          "hold_budget_s": 30,
          "estimated_minutes": 6.4,
          "why": "A short mixed plan that changes daily; counted in beats, reps and holds, with minutes shown only as an estimate."
        },
        {
          "level": 3,
          "bpm": {
            "min_bpm": 46,
            "default_bpm": 52,
            "max_bpm": 58
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 10,
          "session_hold_total_cap_s": 60,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "blocks_pool": [
            "relax_jaw (steady, 40 beats at level pace)",
            "keep_the_beat (2 rounds)",
            "reach_the_count (half target)",
            "hold_set (holds within cap)",
            "tower (3 floors)"
          ],
          "plan_rule": "always relax_jaw first and last; pick 2 middle blocks from the pool with a deterministic seed = hash(YYYY-MM-DD); same date -> same plan",
          "hold_budget_s": 40,
          "estimated_minutes": 6.5,
          "why": "A short mixed plan that changes daily; counted in beats, reps and holds, with minutes shown only as an estimate."
        },
        {
          "level": 4,
          "bpm": {
            "min_bpm": 52,
            "default_bpm": 58,
            "max_bpm": 64
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 15,
          "session_hold_total_cap_s": 90,
          "max_holds": 8,
          "min_rest_breaths": 4,
          "blocks_pool": [
            "relax_jaw (steady, 40 beats at level pace)",
            "keep_the_beat (2 rounds)",
            "reach_the_count (half target)",
            "hold_set (holds within cap)",
            "tower (3 floors)"
          ],
          "plan_rule": "always relax_jaw first and last; pick 2 middle blocks from the pool with a deterministic seed = hash(YYYY-MM-DD); same date -> same plan",
          "hold_budget_s": 50,
          "estimated_minutes": 6.6,
          "why": "A short mixed plan that changes daily; counted in beats, reps and holds, with minutes shown only as an estimate."
        },
        {
          "level": 5,
          "bpm": {
            "min_bpm": 58,
            "default_bpm": 64,
            "max_bpm": 70
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 20,
          "session_hold_total_cap_s": 120,
          "max_holds": 10,
          "min_rest_breaths": 4,
          "blocks_pool": [
            "relax_jaw (steady, 40 beats at level pace)",
            "keep_the_beat (2 rounds)",
            "reach_the_count (half target)",
            "hold_set (holds within cap)",
            "tower (3 floors)"
          ],
          "plan_rule": "always relax_jaw first and last; pick 2 middle blocks from the pool with a deterministic seed = hash(YYYY-MM-DD); same date -> same plan",
          "hold_budget_s": 60,
          "estimated_minutes": 7.0,
          "why": "A short mixed plan that changes daily; counted in beats, reps and holds, with minutes shown only as an estimate."
        },
        {
          "level": 6,
          "bpm": {
            "min_bpm": 64,
            "default_bpm": 70,
            "max_bpm": 76
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 25,
          "session_hold_total_cap_s": 150,
          "max_holds": 10,
          "min_rest_breaths": 3,
          "blocks_pool": [
            "relax_jaw (steady, 40 beats at level pace)",
            "keep_the_beat (2 rounds)",
            "reach_the_count (half target)",
            "hold_set (holds within cap)",
            "tower (3 floors)"
          ],
          "plan_rule": "always relax_jaw first and last; pick 2 middle blocks from the pool with a deterministic seed = hash(YYYY-MM-DD); same date -> same plan",
          "hold_budget_s": 70,
          "estimated_minutes": 6.8,
          "why": "A short mixed plan that changes daily; counted in beats, reps and holds, with minutes shown only as an estimate."
        },
        {
          "level": 7,
          "bpm": {
            "min_bpm": 70,
            "default_bpm": 76,
            "max_bpm": 82
          },
          "hold_cap_note": "hold_cap_s is the counted hold, excluding the lead-in",
          "hold_cap_s": 30,
          "session_hold_total_cap_s": 180,
          "max_holds": 12,
          "min_rest_breaths": 3,
          "blocks_pool": [
            "relax_jaw (steady, 40 beats at level pace)",
            "keep_the_beat (2 rounds)",
            "reach_the_count (half target)",
            "hold_set (holds within cap)",
            "tower (3 floors)"
          ],
          "plan_rule": "always relax_jaw first and last; pick 2 middle blocks from the pool with a deterministic seed = hash(YYYY-MM-DD); same date -> same plan",
          "hold_budget_s": 80,
          "estimated_minutes": 7.2,
          "why": "A short mixed plan that changes daily; counted in beats, reps and holds, with minutes shown only as an estimate."
        }
      ]
    }
  ]
}
```

## Customisation

```json
{
  "block": "sliders",
  "id": "gm.sliders",
  "rows": [
    {
      "id": "difficulty",
      "min": -2,
      "max": 2,
      "default": 0,
      "step": 1,
      "effect": "level offset applied to the mode level (clamped to 1-7); BPM caps still apply"
    },
    {
      "id": "duration_rounds",
      "min": 1,
      "max": 10,
      "default": 3,
      "step": 1,
      "effect": "rounds per session (Keep the Beat rounds, Tower floors added/removed within the level cap, Daily Training block repeats)"
    },
    {
      "id": "beat_variability",
      "min": 0,
      "max": 20,
      "default": 0,
      "step": 5,
      "effect": "random BPM change per round, ± percent, clamped to the type range and caps"
    },
    {
      "id": "rest_beats",
      "min": 4,
      "max": 32,
      "default": 8,
      "step": 4,
      "effect": "rest beats between rounds; between holds the breathing-break rule (min_rest_breaths) is the minimum"
    }
  ]
}
```

```json
{
  "block": "presets",
  "id": "gm.presets",
  "difficulty_pick": {
    "easy": {
      "difficulty": -1,
      "duration_rounds": 2,
      "beat_variability": 0,
      "rest_beats": 16
    },
    "normal": {
      "difficulty": 0,
      "duration_rounds": 3,
      "beat_variability": 0,
      "rest_beats": 8
    },
    "hard": {
      "difficulty": 1,
      "duration_rounds": 5,
      "beat_variability": 10,
      "rest_beats": 8
    }
  },
  "presets": [
    {
      "id": "gm.preset.short",
      "title": "Short",
      "values": {
        "difficulty": 0,
        "duration_rounds": 2,
        "beat_variability": 0,
        "rest_beats": 8
      }
    },
    {
      "id": "gm.preset.steady",
      "title": "Steady",
      "values": {
        "difficulty": 0,
        "duration_rounds": 4,
        "beat_variability": 0,
        "rest_beats": 12
      }
    },
    {
      "id": "gm.preset.varied",
      "title": "Varied",
      "values": {
        "difficulty": 0,
        "duration_rounds": 4,
        "beat_variability": 15,
        "rest_beats": 8
      }
    },
    {
      "id": "gm.preset.relaxed",
      "title": "Relaxed",
      "values": {
        "difficulty": -2,
        "duration_rounds": 3,
        "beat_variability": 0,
        "rest_beats": 24
      }
    }
  ],
  "rules": [
    "Picking easy/normal/hard or a preset sets all four sliders; any slider can then be moved.",
    "User presets are saved as {id, title, values}."
  ]
}
```

## Rewards

```json
{
  "block": "rewards",
  "id": "gm.rewards",
  "streak": {
    "unit": "week",
    "counts_when": "at least 1 optional session (BPM or any game mode) in the ISO week",
    "grace": "rest days never break anything; 1 grace week per 4 weeks keeps the streak when a week has no session",
    "on_gap": "streak pauses (shown as 'paused'), never resets below the best; best streak is kept"
  },
  "unlocks": [
    {
      "id": "gm.unlock.tower",
      "after": "3 gm.keep_the_beat sessions",
      "note": "Tower is listed from the start; this only adds its preset 'Varied'"
    },
    {
      "id": "gm.unlock.slow_fast_sounds",
      "after": "5 sessions of any mode",
      "note": "extra metronome sounds"
    },
    {
      "id": "gm.unlock.themes",
      "after": "4 streak weeks",
      "note": "player colour themes"
    }
  ],
  "rules": [
    "Rewards only: no penalties, no lost progress, no lost unlocks.",
    "Stopping early (or for safety: pain, numbness, dizziness, bleeding, strong gag) is logged neutrally and never costs a streak or unlock."
  ]
}
```

## Progression contribution

```json
{
  "block": "table",
  "id": "gm.progression_contribution",
  "rows": [
    {
      "input": "optional session completed (BPM player or game mode; any 'clear' or user stop after >= 1 full round)",
      "feeds": "sexual track completion day (phase.ts countCompletionDays)",
      "cap": "max 2 days per ISO week from optional sessions; never more than 1/3 of the current phase threshold"
    },
    {
      "input": "same session, user-library type (category key known)",
      "feeds": "progression.ts category progress (+1 toward advanceEvery)",
      "cap": "max 1 per category per day"
    },
    {
      "input": "'not comfortable' or a safety stop",
      "feeds": "progression.ts recentFlags (step-back logic) and bpm deload rule",
      "cap": "none (safety)"
    },
    {
      "input": "mode level cleared",
      "feeds": "mode level only (not track phase)",
      "cap": "mode level +1 per session at most; never above the BPM level source"
    }
  ],
  "rules": [
    "Optional modes never take a daily-plan slot unless the user adds them, never replace a planned task, and never block phase advancement.",
    "The core phase plan and all other tracks are unaffected."
  ]
}
```

## Safety: gag-reflex progression

```json
{
  "block": "table",
  "id": "gm.gag_guidance",
  "rows": [
    {
      "rule": "graded_steps",
      "detail": "Increase exposure in small steps over days (duration and frequency slowly increased); practise twice a day at most.",
      "src": [
        "G1",
        "G2",
        "G3"
      ]
    },
    {
      "rule": "stop_before_strong_gag",
      "detail": "Work up to the point just before a gag; at any sign of an impending gag, remove the aid, relax and resume more slowly. Never force.",
      "src": [
        "G1",
        "G2"
      ]
    },
    {
      "rule": "relaxation_and_nasal_breathing",
      "detail": "Pair every step with relaxation and paced nose breathing.",
      "src": [
        "G1",
        "G3"
      ]
    },
    {
      "rule": "no_progress_on_bad_day",
      "detail": "No level-up on a bad day (comfort <= 2); step back one level after discomfort.",
      "src": [],
      "basis": "design default"
    },
    {
      "rule": "not_after_eating",
      "detail": "Do not train within about 1 hour after eating.",
      "src": [],
      "basis": "design default"
    },
    {
      "rule": "evidence",
      "detail": "Evidence for graded desensitisation is limited, mostly case reports; it is described as generally helpful with no reported adverse effects.",
      "src": [
        "G4"
      ]
    }
  ]
}
```

## Stopwatch and personal bests

```json
{
  "block": "stopwatch_pb_schema",
  "id": "gm.stopwatch",
  "stopwatch": "count-up only, shown in seconds while a hold runs; stops on release or Stop; never counts down",
  "lead_in_s": {
    "min": 2,
    "max": 3,
    "default": 3,
    "note": "not counted toward the hold"
  },
  "record": {
    "mode": "gm.* id",
    "exercise_id": "ul:<slug> (category key Oral) or a content/pairing id",
    "best_hold_s": "number, counted seconds excluding lead-in",
    "set_at": "ISO datetime"
  },
  "rules": [
    "A new best replaces the record; the app never lowers it.",
    "Targets are min(best + max_pb_increment_s, level hold_cap_s): a best above the cap is kept but not targeted.",
    "Holds stopped for safety are logged but never set a best."
  ]
}
```

## Library categories

```json
{
  "block": "table",
  "id": "gm.category_map",
  "note": "User-library entries map to modes by category key only (exact match, as in the app). No library text is used. Pelvic-floor content lives in sexual-wellness.md and bpm.md.",
  "rows": [
    {
      "category_key": "Oral",
      "modes": [
        "gm.keep_the_beat",
        "gm.hold_challenge",
        "gm.reach_the_count",
        "gm.max_hold",
        "gm.tower",
        "gm.daily_training"
      ]
    }
  ]
}
```

## Levels

```json
{
  "block": "table",
  "id": "gm.level_note",
  "rows": [
    {
      "note": "Modes use levels 1-7, matching the user-library Progression scale (parser clamp 1-7) and bpm.md. The sexual track has 4 phases in the app seed (content README: 5) and per-category progression goes to 10; mode level starts at the BPM level from bpm.level_source and then follows each mode's progression rule."
    }
  ]
}
```

## Sources

- [G1] Dental Fears Research Clinic (Univ. of Washington): Tips for the gag reflex (systematic desensitisation): https://www.dentalfearcentral.org/media/tips_gag_reflex.pdf
- [G2] CPD for Dental Hygienists: Dental management of patients with a gag reflex (2024): https://www.cpd4dentalhygienists.co.uk/PDFs/Dental%20Management%20of%20Patients%20with%20a%20Gag%20Reflex%20Feb%202024checkedH.pdf
- [G3] Colvenkar et al. (2022), A simple step-by-step technique for the management of gagging, Cureus: https://pmc.ncbi.nlm.nih.gov/articles/PMC9127034/
- [G4] O'Donald et al. (2025), Psychological interventions for gagging, Special Care in Dentistry: https://pmc.ncbi.nlm.nih.gov/articles/PMC11720398/

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "G1",
      "title": "Dental Fears Research Clinic (Univ. of Washington): Tips for the gag reflex (systematic desensitisation)",
      "url": "https://www.dentalfearcentral.org/media/tips_gag_reflex.pdf"
    },
    {
      "id": "G2",
      "title": "CPD for Dental Hygienists: Dental management of patients with a gag reflex (2024)",
      "url": "https://www.cpd4dentalhygienists.co.uk/PDFs/Dental%20Management%20of%20Patients%20with%20a%20Gag%20Reflex%20Feb%202024checkedH.pdf"
    },
    {
      "id": "G3",
      "title": "Colvenkar et al. (2022), A simple step-by-step technique for the management of gagging, Cureus",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC9127034/"
    },
    {
      "id": "G4",
      "title": "O'Donald et al. (2025), Psychological interventions for gagging, Special Care in Dentistry",
      "url": "https://pmc.ncbi.nlm.nih.gov/articles/PMC11720398/"
    }
  ]
}
```
