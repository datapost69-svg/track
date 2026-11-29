# Voice feminisation / softening

Lifestyle track. Self-practice drills based on the components SLPs work on: resonance, pitch, intonation, intensity and breath. A voice-trained speech-language pathologist is the gold standard; this programme is not a substitute. Every drill carries the same stop rule.

Stop rule: Stop the session on pain, strain, hoarseness or a tickly/raw throat; rest the voice that day. Persistent hoarseness or voice changes: see a doctor (ENT).

```json
{
  "block": "programme",
  "id": "voice",
  "track": "lifestyle",
  "title": "Voice"
}
```

## Items

```json
{
  "block": "items",
  "items": [
    {
      "id": "voice.water",
      "name": "Water bottle",
      "category": "voice",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "voice.recorder",
      "name": "Phone or PC voice recorder",
      "category": "voice",
      "track": "lifestyle",
      "min_phase": 1,
      "optional": false
    },
    {
      "id": "voice.pitch_app",
      "name": "Pitch/tuner app (shows Hz or note)",
      "category": "voice",
      "track": "lifestyle",
      "min_phase": 3,
      "optional": false,
      "notes": "Any free offline tuner works."
    },
    {
      "id": "voice.reading_texts",
      "name": "Reading passages (built-in text list)",
      "category": "voice",
      "track": "lifestyle",
      "min_phase": 4,
      "optional": false,
      "notes": "Virtual item."
    },
    {
      "id": "voice.humidifier",
      "name": "Room humidifier",
      "category": "voice",
      "track": "lifestyle",
      "min_phase": 2,
      "optional": true,
      "notes": "NIDCD suggests about 30% humidity at home."
    }
  ]
}
```

## Levels and tasks

```json
{
  "block": "levels",
  "programme": "voice",
  "levels": [
    {
      "level": 1,
      "name": "Vocal health and breath",
      "entry": {
        "track": "lifestyle",
        "phase": 1,
        "default_logged_days": 0
      },
      "tasks": [
        {
          "id": "voice.l1.hydrate",
          "title": "Hydration and vocal naps",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 0,
          "items": [
            "voice.water"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Drink water through the day; balance caffeine or alcohol with extra water.",
            "Take short voice rests (vocal naps) on talk-heavy days.",
            "Log yes/no."
          ],
          "why": "Hydrated vocal folds vibrate more easily; rest prevents fatigue.",
          "mistakes": [
            "Practising when already hoarse."
          ],
          "src": [
            "S3"
          ]
        },
        {
          "id": "voice.l1.breath",
          "title": "Breath support",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 3,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Sit or stand tall, shoulders relaxed.",
            "Breathe in low (belly and lower ribs expand), out slowly on a soft 'sss' for as long as comfortable.",
            "5 breaths, then 5 on a gentle 'mmm'."
          ],
          "why": "Speaking with breath support instead of throat effort reduces strain.",
          "mistakes": [
            "Lifting shoulders to breathe.",
            "Pushing to the last bit of air."
          ],
          "src": [
            "S3",
            "S2"
          ]
        },
        {
          "id": "voice.l1.warmup",
          "title": "Warm-up hum",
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
            "Gentle hum on a comfortable note, lips closed, jaw loose.",
            "Slide the hum slowly up and down a little (no strain).",
            "1–2 minutes."
          ],
          "why": "Easy phonation warms up before drills.",
          "mistakes": [
            "Humming loudly or at range extremes."
          ],
          "safety": "Stop the session on pain, strain, hoarseness or a tickly/raw throat; rest the voice that day. Persistent hoarseness or voice changes: see a doctor (ENT)."
        },
        {
          "id": "voice.l1.baseline",
          "title": "Baseline recording",
          "frequency": {
            "type": "once"
          },
          "minutes": 5,
          "items": [
            "voice.recorder"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Record a fixed passage (built-in text 1) and 30 s of free speech.",
            "Save locally; label with date."
          ],
          "why": "A fixed baseline makes later comparison objective.",
          "mistakes": [
            "Re-recording until it sounds 'good'."
          ]
        }
      ]
    },
    {
      "level": 2,
      "name": "Resonance",
      "entry": {
        "track": "lifestyle",
        "phase": 2,
        "default_logged_days": 14
      },
      "tasks": [
        {
          "id": "voice.l2.resonance_hum",
          "title": "Forward resonance: hum to words",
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
            "Hum 'mmm' and notice vibration at the lips and front of the face.",
            "Keep that feeling: 'mmm-me', 'mmm-my', 'mmm-more', then short phrases ('my mum made more').",
            "Light, easy volume."
          ],
          "why": "Oral/forward resonance therapy is used to increase perceived femininity and can raise pitch slightly without forcing it.",
          "mistakes": [
            "Pushing pitch up with throat tension instead of shifting resonance.",
            "Getting louder."
          ],
          "safety": "Stop the session on pain, strain, hoarseness or a tickly/raw throat; rest the voice that day. Persistent hoarseness or voice changes: see a doctor (ENT).",
          "src": [
            "S1",
            "S2"
          ]
        },
        {
          "id": "voice.l2.flow",
          "title": "Flow phonation: easy onset",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 3,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Start words on a slight breath ('h' feel): 'hello', 'how', 'who'.",
            "Then without the 'h' but equally easy onset.",
            "10 words."
          ],
          "why": "Flow phonation balances airflow and reduces pressed, effortful voice.",
          "mistakes": [
            "Hard glottal starts.",
            "Becoming so breathy you run out of air."
          ],
          "safety": "Stop the session on pain, strain, hoarseness or a tickly/raw throat; rest the voice that day. Persistent hoarseness or voice changes: see a doctor (ENT).",
          "src": [
            "S2"
          ]
        },
        {
          "id": "voice.l2.session_cap",
          "title": "Session cap",
          "frequency": {
            "type": "rule"
          },
          "minutes": 0,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Total voice drills per day: default 10 minutes in levels 1–2, 15 minutes from level 3 (app defaults, adjustable; not clinical figures).",
            "Split into 2 short sessions if preferred."
          ],
          "why": "Short sessions limit fatigue.",
          "mistakes": [
            "One long session to 'catch up'."
          ]
        }
      ]
    },
    {
      "level": 3,
      "name": "Pitch range",
      "entry": {
        "track": "lifestyle",
        "phase": 3,
        "default_logged_days": 42
      },
      "tasks": [
        {
          "id": "voice.l3.find_range",
          "title": "Comfortable pitch range check",
          "frequency": {
            "type": "times_per_week",
            "times": 1,
            "slot": "any"
          },
          "minutes": 5,
          "items": [
            "voice.pitch_app"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Glide gently from a comfortable low note up to a comfortable high note on 'ee' (no straining at either end).",
            "Note the lowest and highest easy notes in the app.",
            "Pick a target speaking area inside the easy range; reference points: ~155–185 Hz is often heard as gender-neutral, ~180 Hz average in a 140–300 Hz range is a strong female marker (UCSF)."
          ],
          "why": "Speaking pitch sits inside the easy range; pitch alone doesn't decide how a voice is heard.",
          "mistakes": [
            "Chasing a Hz number with strain.",
            "Ignoring resonance and intonation."
          ],
          "safety": "Stop the session on pain, strain, hoarseness or a tickly/raw throat; rest the voice that day. Persistent hoarseness or voice changes: see a doctor (ENT).",
          "src": [
            "S2",
            "S1"
          ]
        },
        {
          "id": "voice.l3.pitch_glides",
          "title": "Pitch glides on words",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 4,
          "items": [
            "voice.pitch_app"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Say 'one' at your target pitch; check the app.",
            "Count 1–10 staying near target, resonance forward.",
            "Then 3 short sentences."
          ],
          "why": "Repetition at target pitch builds a habit with less effort.",
          "mistakes": [
            "Throat squeezing to hold pitch.",
            "Monotone delivery."
          ],
          "safety": "Stop the session on pain, strain, hoarseness or a tickly/raw throat; rest the voice that day. Persistent hoarseness or voice changes: see a doctor (ENT).",
          "src": [
            "S2"
          ]
        },
        {
          "id": "voice.l3.soft_intensity",
          "title": "Lighter intensity, no vocal fry",
          "frequency": {
            "type": "times_per_week",
            "times": 4,
            "slot": "any"
          },
          "minutes": 3,
          "items": [
            "voice.recorder"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Read a sentence at normal volume, then slightly softer (not whispering).",
            "Listen back: remove creaky 'fry' at phrase ends by keeping breath to the end."
          ],
          "why": "Lower intensity and avoiding vocal fry contribute to feminisation.",
          "mistakes": [
            "Whispering for long periods (strains the voice).",
            "Trailing into fry at the end of sentences."
          ],
          "safety": "Stop the session on pain, strain, hoarseness or a tickly/raw throat; rest the voice that day. Persistent hoarseness or voice changes: see a doctor (ENT).",
          "src": [
            "S2",
            "S3"
          ]
        }
      ]
    },
    {
      "level": 4,
      "name": "Intonation and carryover",
      "entry": {
        "track": "lifestyle",
        "phase": 4,
        "default_logged_days": 84
      },
      "tasks": [
        {
          "id": "voice.l4.intonation",
          "title": "Intonation patterns",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 5,
          "items": [
            "voice.reading_texts"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Read a passage, deliberately using more pitch movement within phrases.",
            "Use upward glides on key words and questions.",
            "Record one paragraph; listen back."
          ],
          "why": "Speakers perceived as female used more upward patterns and a wider semitone range within utterances.",
          "mistakes": [
            "Ending every sentence on a rising 'question' contour.",
            "Exaggerated sing-song."
          ],
          "safety": "Stop the session on pain, strain, hoarseness or a tickly/raw throat; rest the voice that day. Persistent hoarseness or voice changes: see a doctor (ENT).",
          "src": [
            "S2"
          ]
        },
        {
          "id": "voice.l4.reading",
          "title": "Reading carryover",
          "frequency": {
            "type": "daily",
            "times": 1,
            "slot": "any"
          },
          "minutes": 5,
          "items": [
            "voice.reading_texts"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Read 5 minutes aloud using resonance, pitch and intonation together.",
            "Stop and reset (hum) if the voice drops back."
          ],
          "why": "Joins the separate elements into continuous speech.",
          "mistakes": [
            "Reading too fast to monitor."
          ],
          "safety": "Stop the session on pain, strain, hoarseness or a tickly/raw throat; rest the voice that day. Persistent hoarseness or voice changes: see a doctor (ENT)."
        }
      ]
    },
    {
      "level": 5,
      "name": "Daily use",
      "entry": {
        "track": "lifestyle",
        "phase": 5,
        "default_logged_days": 140
      },
      "tasks": [
        {
          "id": "voice.l5.conversation",
          "title": "Conversation carryover",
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
            "Use the trained voice in one real interaction (shop, call, voice message).",
            "Log: used yes/no, comfort 1–5."
          ],
          "why": "Real use is where the habit forms.",
          "mistakes": [
            "Only using it during drills."
          ],
          "safety": "Stop the session on pain, strain, hoarseness or a tickly/raw throat; rest the voice that day. Persistent hoarseness or voice changes: see a doctor (ENT)."
        },
        {
          "id": "voice.l5.monthly_compare",
          "title": "Monthly recording compare",
          "frequency": {
            "type": "every_n_days",
            "n": 30
          },
          "minutes": 10,
          "items": [
            "voice.recorder"
          ],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Record the baseline passage and 30 s of free speech again.",
            "Compare with baseline and last month; note one focus for next month."
          ],
          "why": "Objective comparison guides what to drill next.",
          "mistakes": [
            "Judging from memory."
          ]
        },
        {
          "id": "voice.l5.slp",
          "title": "Speech-language pathologist (optional)",
          "frequency": {
            "type": "once"
          },
          "minutes": 0,
          "items": [],
          "applies_to": {
            "all": true
          },
          "how_to": [
            "Consider a voice-trained SLP for assessment and a tailored plan.",
            "Tell them what you've been practising."
          ],
          "why": "Specialty-trained SLPs are best equipped for safe, efficient voice change; they are the gold standard.",
          "mistakes": [
            "Pushing through recurring strain without assessment."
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

Frequency type `rule` is a constraint the generator applies, not a checklist item.

## Sources

- [S1] ASHA Practice Portal: Gender Affirming Voice and Communication: https://www.asha.org/practice-portal/professional-issues/gender-affirming-voice-and-communication/
- [S2] UCSF Gender Affirming Health Program: Transgender voice and communication – vocal health and considerations (Schneider & Courey): https://transcare.ucsf.edu/guidelines/vocal-health
- [S3] NIDCD (NIH): Taking Care of Your Voice: https://www.nidcd.nih.gov/health/taking-care-your-voice

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "ASHA Practice Portal: Gender Affirming Voice and Communication",
      "url": "https://www.asha.org/practice-portal/professional-issues/gender-affirming-voice-and-communication/"
    },
    {
      "id": "S2",
      "title": "UCSF Gender Affirming Health Program: Transgender voice and communication – vocal health and considerations (Schneider & Courey)",
      "url": "https://transcare.ucsf.edu/guidelines/vocal-health"
    },
    {
      "id": "S3",
      "title": "NIDCD (NIH): Taking Care of Your Voice",
      "url": "https://www.nidcd.nih.gov/health/taking-care-your-voice"
    }
  ]
}
```
