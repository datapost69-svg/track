# Swap alternatives (Lifestyle and Sexual wellness)

Why swap fails today: the app's findReplacement (src/core/generators.ts) only swaps within the same track and the same sub-category, and for content tasks the sub-category is the programme (contentSeed.ts sets `category: t.programme`). It also excludes entries already in today's plan. Daily tasks in a Lifestyle or Sexual-wellness programme are usually all in the plan already, and they are distinct steps rather than interchangeable options, so the pool is empty. Fitness works because its library has interchangeable entries per category.

Content fix: every recurring Lifestyle and Sexual-wellness task now belongs to a `swap_group`. Each group adds 1–3 `swap_only` alternate tasks that are never scheduled on their own and exist only as swap targets. One-off, rule, hygiene and safety tasks are listed in `no_swap` with a reason (remove-only).

```json
{
  "block": "programme",
  "id": "swap-alternatives",
  "track": "lifestyle",
  "title": "Swap alternatives"
}
```

## Task to group map

```json
{
  "block": "table",
  "id": "swap.task_groups",
  "rows": [
    {
      "task": "skin.l1.cleanse_am",
      "swap_group": "swap.skin.cleanse"
    },
    {
      "task": "skin.l1.cleanse_pm",
      "swap_group": "swap.skin.cleanse"
    },
    {
      "task": "skin.l2.post_sweat",
      "swap_group": "swap.skin.cleanse"
    },
    {
      "task": "skin.l1.moisturise",
      "swap_group": "swap.skin.moisturise"
    },
    {
      "task": "skin.l3.barrier",
      "swap_group": "swap.skin.moisturise"
    },
    {
      "task": "skin.l2.body_moist",
      "swap_group": "swap.skin.moisturise"
    },
    {
      "task": "skin.l1.spf",
      "swap_group": "swap.skin.spf"
    },
    {
      "task": "skin.l2.blot",
      "swap_group": "swap.skin.checks"
    },
    {
      "task": "skin.l2.hands_off",
      "swap_group": "swap.skin.checks"
    },
    {
      "task": "skin.l2.weekly_review",
      "swap_group": "swap.skin.checks"
    },
    {
      "task": "skin.l4.monthly_review",
      "swap_group": "swap.skin.checks"
    },
    {
      "task": "skin.l3.vitc",
      "swap_group": "swap.skin.actives"
    },
    {
      "task": "skin.l3.retinoid_start",
      "swap_group": "swap.skin.actives"
    },
    {
      "task": "skin.l4.retinoid_ramp",
      "swap_group": "swap.skin.actives"
    },
    {
      "task": "skin.l3.acid_weekly",
      "swap_group": "swap.skin.actives"
    },
    {
      "task": "skin.l4.second_active",
      "swap_group": "swap.skin.actives"
    },
    {
      "task": "hair.l1.wash",
      "swap_group": "swap.hair.wash"
    },
    {
      "task": "hair.l1.condition",
      "swap_group": "swap.hair.wash"
    },
    {
      "task": "hair.l1.dry_gently",
      "swap_group": "swap.hair.wash"
    },
    {
      "task": "hair.l1.detangle",
      "swap_group": "swap.hair.wash"
    },
    {
      "task": "hair.l2.leave_in",
      "swap_group": "swap.hair.wash"
    },
    {
      "task": "hair.l2.heat_protect",
      "swap_group": "swap.hair.wash"
    },
    {
      "task": "hair.l4.product_light",
      "swap_group": "swap.hair.wash"
    },
    {
      "task": "hair.l2.blowdry",
      "swap_group": "swap.hair.style"
    },
    {
      "task": "hair.l3.flat_iron",
      "swap_group": "swap.hair.style"
    },
    {
      "task": "hair.l3.curl_iron",
      "swap_group": "swap.hair.style"
    },
    {
      "task": "hair.l3.awkward_style",
      "swap_group": "swap.hair.style"
    },
    {
      "task": "hair.l4.style_practice",
      "swap_group": "swap.hair.style"
    },
    {
      "task": "hair.l1.length_log",
      "swap_group": "swap.hair.checks"
    },
    {
      "task": "hair.l2.tension_check",
      "swap_group": "swap.hair.checks"
    },
    {
      "task": "hair.l3.scalp_check",
      "swap_group": "swap.hair.checks"
    },
    {
      "task": "hair.l4.quarterly_review",
      "swap_group": "swap.hair.checks"
    },
    {
      "task": "hair.l3.trim",
      "swap_group": "swap.hair.checks"
    },
    {
      "task": "bh.l1.trim",
      "swap_group": "swap.bh.remove"
    },
    {
      "task": "bh.l1.shave",
      "swap_group": "swap.bh.remove"
    },
    {
      "task": "bh.l3.depilatory",
      "swap_group": "swap.bh.remove"
    },
    {
      "task": "bh.l3.epilate",
      "swap_group": "swap.bh.remove"
    },
    {
      "task": "bh.l3.wax",
      "swap_group": "swap.bh.remove"
    },
    {
      "task": "bh.l4.ipl_session",
      "swap_group": "swap.bh.remove"
    },
    {
      "task": "bh.l1.aftercare",
      "swap_group": "swap.bh.care"
    },
    {
      "task": "bh.l2.exfoliate",
      "swap_group": "swap.bh.care"
    },
    {
      "task": "bh.l2.ingrown_check",
      "swap_group": "swap.bh.care"
    },
    {
      "task": "bh.l1.blade_log",
      "swap_group": "swap.bh.care"
    },
    {
      "task": "pg.l1.wall_stand",
      "swap_group": "swap.pg.stand"
    },
    {
      "task": "pg.l1.shoulder_squeeze",
      "swap_group": "swap.pg.stand"
    },
    {
      "task": "pg.l2.side_bend",
      "swap_group": "swap.pg.stand"
    },
    {
      "task": "pg.l1.sit_check",
      "swap_group": "swap.pg.stand"
    },
    {
      "task": "pg.l1.breaks",
      "swap_group": "swap.pg.stand"
    },
    {
      "task": "pg.l2.hip_flexor",
      "swap_group": "swap.pg.hips"
    },
    {
      "task": "pg.l2.ninety_ninety",
      "swap_group": "swap.pg.hips"
    },
    {
      "task": "pg.l2.glute_bridge",
      "swap_group": "swap.pg.hips"
    },
    {
      "task": "pg.l3.line_walk",
      "swap_group": "swap.pg.walk"
    },
    {
      "task": "pg.l3.arm_swing",
      "swap_group": "swap.pg.walk"
    },
    {
      "task": "pg.l4.real_walk",
      "swap_group": "swap.pg.walk"
    },
    {
      "task": "pg.l4.transitions",
      "swap_group": "swap.pg.walk"
    },
    {
      "task": "pg.l4.heels",
      "swap_group": "swap.pg.walk"
    },
    {
      "task": "pg.l3.mirror_review",
      "swap_group": "swap.pg.walk"
    },
    {
      "task": "voice.l1.hydrate",
      "swap_group": "swap.voice.base"
    },
    {
      "task": "voice.l1.breath",
      "swap_group": "swap.voice.base"
    },
    {
      "task": "voice.l1.warmup",
      "swap_group": "swap.voice.base"
    },
    {
      "task": "voice.l2.resonance_hum",
      "swap_group": "swap.voice.resonance"
    },
    {
      "task": "voice.l2.flow",
      "swap_group": "swap.voice.resonance"
    },
    {
      "task": "voice.l3.soft_intensity",
      "swap_group": "swap.voice.resonance"
    },
    {
      "task": "voice.l3.find_range",
      "swap_group": "swap.voice.pitch"
    },
    {
      "task": "voice.l3.pitch_glides",
      "swap_group": "swap.voice.pitch"
    },
    {
      "task": "voice.l4.intonation",
      "swap_group": "swap.voice.pitch"
    },
    {
      "task": "voice.l4.reading",
      "swap_group": "swap.voice.carry"
    },
    {
      "task": "voice.l5.conversation",
      "swap_group": "swap.voice.carry"
    },
    {
      "task": "style.l3.outfit",
      "swap_group": "swap.style.daily"
    },
    {
      "task": "style.l4.accessories",
      "swap_group": "swap.style.daily"
    },
    {
      "task": "style.l3.fit_check",
      "swap_group": "swap.style.daily"
    },
    {
      "task": "style.l2.care",
      "swap_group": "swap.style.care"
    },
    {
      "task": "style.l2.next_buy",
      "swap_group": "swap.style.care"
    },
    {
      "task": "style.l4.season_review",
      "swap_group": "swap.style.care"
    },
    {
      "task": "decor.l1.reset",
      "swap_group": "swap.decor.daily"
    },
    {
      "task": "decor.l1.declutter",
      "swap_group": "swap.decor.daily"
    },
    {
      "task": "decor.l3.project",
      "swap_group": "swap.decor.project"
    },
    {
      "task": "decor.l3.budget",
      "swap_group": "swap.decor.project"
    },
    {
      "task": "decor.l4.review",
      "swap_group": "swap.decor.project"
    },
    {
      "task": "mk.l1.prep",
      "swap_group": "swap.mk.base"
    },
    {
      "task": "mk.l1.tint",
      "swap_group": "swap.mk.base"
    },
    {
      "task": "mk.l1.conceal",
      "swap_group": "swap.mk.base"
    },
    {
      "task": "mk.l1.brows",
      "swap_group": "swap.mk.base"
    },
    {
      "task": "mk.l1.lip",
      "swap_group": "swap.mk.base"
    },
    {
      "task": "mk.l2.blush",
      "swap_group": "swap.mk.detail"
    },
    {
      "task": "mk.l2.mascara",
      "swap_group": "swap.mk.detail"
    },
    {
      "task": "mk.l2.light_contour",
      "swap_group": "swap.mk.detail"
    },
    {
      "task": "mk.l2.lashes",
      "swap_group": "swap.mk.detail"
    },
    {
      "task": "mk.l3.soft_liner",
      "swap_group": "swap.mk.detail"
    },
    {
      "task": "mk.l3.soft_look",
      "swap_group": "swap.mk.looks"
    },
    {
      "task": "mk.l3.femboy_look",
      "swap_group": "swap.mk.looks"
    },
    {
      "task": "mk.l4.remove",
      "swap_group": "swap.mk.care"
    },
    {
      "task": "mk.l4.hygiene",
      "swap_group": "swap.mk.care"
    },
    {
      "task": "sw.l1.pf_long",
      "swap_group": "swap.sw.pf"
    },
    {
      "task": "sw.l1.pf_quick",
      "swap_group": "swap.sw.pf"
    },
    {
      "task": "sw.l2.pf_positions",
      "swap_group": "swap.sw.pf"
    },
    {
      "task": "sw.l4.pf_maintain",
      "swap_group": "swap.sw.pf"
    },
    {
      "task": "sw.l2.functional",
      "swap_group": "swap.sw.pf"
    },
    {
      "task": "sw.l1.reverse",
      "swap_group": "swap.sw.relax"
    },
    {
      "task": "sw.l3.timer",
      "swap_group": "swap.sw.relax"
    }
  ]
}
```

## Groups and alternates

```json
{
  "block": "swap_groups",
  "groups": [
    {
      "id": "swap.skin.cleanse",
      "programme": "skincare",
      "track": "lifestyle",
      "members": [
        "skin.l1.cleanse_am",
        "skin.l1.cleanse_pm",
        "skin.l2.post_sweat"
      ],
      "alternates": [
        {
          "id": "alt.skin.micellar",
          "title": "Micellar water cleanse",
          "minutes": 2,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Soak a cotton pad with micellar water.",
            "Wipe gently; do not rub.",
            "Rinse after if the label says to."
          ],
          "why": "A no-lather option on days a full wash is not practical.",
          "mistakes": [
            "Scrubbing with the pad."
          ],
          "programme": "skincare",
          "swap_group": "swap.skin.cleanse",
          "level": 1
        },
        {
          "id": "alt.skin.water_rinse",
          "title": "Lukewarm water rinse (morning)",
          "minutes": 1,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Rinse face with lukewarm water.",
            "Pat dry with a clean towel."
          ],
          "why": "Lighter morning option if skin feels dry or tight.",
          "mistakes": [
            "Using it in the evening when sunscreen or makeup needs removing."
          ],
          "programme": "skincare",
          "swap_group": "swap.skin.cleanse",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.skin.moisturise",
      "programme": "skincare",
      "track": "lifestyle",
      "members": [
        "skin.l1.moisturise",
        "skin.l3.barrier",
        "skin.l2.body_moist"
      ],
      "alternates": [
        {
          "id": "alt.skin.light_layer",
          "title": "Light moisturiser layer",
          "minutes": 1,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Use a gel or light lotion instead of cream.",
            "Apply to damp skin."
          ],
          "why": "For warm days or when skin feels oily.",
          "mistakes": [
            "Skipping moisturiser entirely on retinoid nights."
          ],
          "programme": "skincare",
          "swap_group": "swap.skin.moisturise",
          "level": 1
        },
        {
          "id": "alt.skin.spot_moist",
          "title": "Spot moisturise dry areas",
          "minutes": 1,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Apply moisturiser only to dry patches.",
            "Leave the T-zone light."
          ],
          "why": "Combination-skin option.",
          "mistakes": [
            "Missing visibly dry areas."
          ],
          "programme": "skincare",
          "swap_group": "swap.skin.moisturise",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.skin.spf",
      "programme": "skincare",
      "track": "lifestyle",
      "members": [
        "skin.l1.spf"
      ],
      "alternates": [
        {
          "id": "alt.skin.spf_moist",
          "title": "SPF 30+ moisturiser instead of separate sunscreen",
          "minutes": 1,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Use a moisturiser labelled SPF 30 or higher with UVA protection.",
            "Apply the full amount, not a thin layer."
          ],
          "why": "Fewer steps on busy days.",
          "mistakes": [
            "Relying on makeup with SPF."
          ],
          "programme": "skincare",
          "swap_group": "swap.skin.spf",
          "level": 1
        },
        {
          "id": "alt.skin.spf_stick",
          "title": "Sunscreen stick top-up",
          "minutes": 1,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Swipe an SPF 30+ stick over exposed skin, several passes.",
            "Reapply after sweating."
          ],
          "why": "Easier to carry for reapplication.",
          "mistakes": [
            "One quick pass only."
          ],
          "programme": "skincare",
          "swap_group": "swap.skin.spf",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.skin.checks",
      "programme": "skincare",
      "track": "lifestyle",
      "members": [
        "skin.l2.blot",
        "skin.l2.hands_off",
        "skin.l2.weekly_review",
        "skin.l4.monthly_review"
      ],
      "alternates": [
        {
          "id": "alt.skin.photo",
          "title": "Skin photo log",
          "minutes": 2,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Photo in the same light and angle as last time.",
            "Note one change."
          ],
          "why": "A record makes slow changes visible.",
          "mistakes": [
            "Different lighting each time."
          ],
          "programme": "skincare",
          "swap_group": "swap.skin.checks",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.skin.actives",
      "programme": "skincare",
      "track": "lifestyle",
      "members": [
        "skin.l3.vitc",
        "skin.l3.retinoid_start",
        "skin.l4.retinoid_ramp",
        "skin.l3.acid_weekly",
        "skin.l4.second_active"
      ],
      "alternates": [
        {
          "id": "alt.skin.rest_night",
          "title": "Active rest: moisturise only",
          "minutes": 1,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Skip the active tonight.",
            "Cleanse and moisturise only."
          ],
          "why": "Rest nights help when skin stings or flakes.",
          "mistakes": [
            "Taking several rest nights in a row without noting why."
          ],
          "programme": "skincare",
          "swap_group": "swap.skin.actives",
          "level": 3
        }
      ]
    },
    {
      "id": "swap.hair.wash",
      "programme": "haircare",
      "track": "lifestyle",
      "members": [
        "hair.l1.wash",
        "hair.l1.condition",
        "hair.l1.dry_gently",
        "hair.l1.detangle",
        "hair.l2.leave_in",
        "hair.l2.heat_protect",
        "hair.l4.product_light"
      ],
      "alternates": [
        {
          "id": "alt.hair.cowash",
          "title": "Rinse and condition only",
          "minutes": 5,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Rinse scalp with water.",
            "Condition mid-lengths to ends; rinse."
          ],
          "why": "Lighter wash day for dry hair.",
          "mistakes": [
            "Skipping scalp cleansing for many days if the scalp gets oily."
          ],
          "programme": "haircare",
          "swap_group": "swap.hair.wash",
          "level": 1
        },
        {
          "id": "alt.hair.scalp_only",
          "title": "Scalp-only wash",
          "minutes": 5,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Shampoo the scalp only; let suds run through lengths.",
            "Condition the ends."
          ],
          "why": "Less drying for longer hair.",
          "mistakes": [
            "Piling all hair on top while washing."
          ],
          "programme": "haircare",
          "swap_group": "swap.hair.wash",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.hair.style",
      "programme": "haircare",
      "track": "lifestyle",
      "members": [
        "hair.l2.blowdry",
        "hair.l3.flat_iron",
        "hair.l3.curl_iron",
        "hair.l3.awkward_style",
        "hair.l4.style_practice"
      ],
      "alternates": [
        {
          "id": "alt.hair.airdry",
          "title": "Heat-free style: air-dry with product",
          "minutes": 5,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Apply leave-in or light product to damp hair.",
            "Shape with fingers; leave to dry."
          ],
          "why": "Gives hair a heat-free day.",
          "mistakes": [
            "Touching it while drying (frizz)."
          ],
          "programme": "haircare",
          "swap_group": "swap.hair.style",
          "level": 1
        },
        {
          "id": "alt.hair.clip",
          "title": "Clip or tuck style",
          "minutes": 3,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Tuck behind ears or use one clip at the crown or side.",
            "Change position from yesterday."
          ],
          "why": "Quick option during awkward grow-out stages.",
          "mistakes": [
            "Tight clips in the same spot daily."
          ],
          "programme": "haircare",
          "swap_group": "swap.hair.style",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.hair.checks",
      "programme": "haircare",
      "track": "lifestyle",
      "members": [
        "hair.l1.length_log",
        "hair.l2.tension_check",
        "hair.l3.scalp_check",
        "hair.l4.quarterly_review",
        "hair.l3.trim"
      ],
      "alternates": [
        {
          "id": "alt.hair.photo",
          "title": "Hair photo check",
          "minutes": 2,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Front, side and back photos in the same spot.",
            "Compare with the last set."
          ],
          "why": "Tracks growth and shape between checks.",
          "mistakes": [
            "Different lighting each time."
          ],
          "programme": "haircare",
          "swap_group": "swap.hair.checks",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.bh.remove",
      "programme": "body-hair",
      "track": "lifestyle",
      "members": [
        "bh.l1.trim",
        "bh.l1.shave",
        "bh.l3.depilatory",
        "bh.l3.epilate",
        "bh.l3.wax",
        "bh.l4.ipl_session"
      ],
      "alternates": [
        {
          "id": "alt.bh.trim_only",
          "title": "Trim instead of full removal",
          "minutes": 5,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Trim with a guard instead of removing fully.",
            "Moisturise after."
          ],
          "why": "Gives skin a break from close removal (NHS: avoid shaving every day where possible).",
          "mistakes": [
            "Trimming without a guard on sensitive areas."
          ],
          "programme": "body-hair",
          "swap_group": "swap.bh.remove",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.bh.care",
      "programme": "body-hair",
      "track": "lifestyle",
      "members": [
        "bh.l1.aftercare",
        "bh.l2.exfoliate",
        "bh.l2.ingrown_check",
        "bh.l1.blade_log"
      ],
      "alternates": [
        {
          "id": "alt.bh.moist_only",
          "title": "Fragrance-free moisturiser only",
          "minutes": 2,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Apply a fragrance-free moisturiser to treated areas.",
            "Skip actives and scrubs today."
          ],
          "why": "Lower-irritation option.",
          "mistakes": [
            "Using scented products on freshly shaved skin."
          ],
          "programme": "body-hair",
          "swap_group": "swap.bh.care",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.pg.stand",
      "programme": "posture-gait",
      "track": "lifestyle",
      "members": [
        "pg.l1.wall_stand",
        "pg.l1.shoulder_squeeze",
        "pg.l2.side_bend",
        "pg.l1.sit_check",
        "pg.l1.breaks"
      ],
      "alternates": [
        {
          "id": "alt.pg.doorway",
          "title": "Doorway chest stretch",
          "minutes": 2,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Forearms on a door frame at shoulder height.",
            "Step through gently until a stretch is felt; hold and breathe.",
            "Stop if it pinches."
          ],
          "why": "Opens the front of the shoulders.",
          "mistakes": [
            "Arching the lower back."
          ],
          "programme": "posture-gait",
          "swap_group": "swap.pg.stand",
          "level": 1
        },
        {
          "id": "alt.pg.chin_tuck",
          "title": "Seated chin tuck",
          "minutes": 2,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Sit tall; slide the chin straight back.",
            "Hold briefly, release; repeat slowly."
          ],
          "why": "Desk-friendly head-position drill.",
          "mistakes": [
            "Tipping the head down instead of back."
          ],
          "programme": "posture-gait",
          "swap_group": "swap.pg.stand",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.pg.hips",
      "programme": "posture-gait",
      "track": "lifestyle",
      "members": [
        "pg.l2.hip_flexor",
        "pg.l2.ninety_ninety",
        "pg.l2.glute_bridge"
      ],
      "alternates": [
        {
          "id": "alt.pg.clamshell",
          "title": "Clamshells",
          "minutes": 4,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Lie on your side, knees bent, feet together.",
            "Lift the top knee without rolling back; lower slowly."
          ],
          "why": "Side-hip strength for walking alignment.",
          "mistakes": [
            "Rolling the pelvis backwards."
          ],
          "programme": "posture-gait",
          "swap_group": "swap.pg.hips",
          "level": 2
        },
        {
          "id": "alt.pg.fig4",
          "title": "Figure-4 stretch",
          "minutes": 3,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "On your back, cross one ankle over the opposite knee.",
            "Pull the lower leg towards you until a stretch is felt; hold, switch."
          ],
          "why": "Hip mobility alternative.",
          "mistakes": [
            "Forcing the knee."
          ],
          "programme": "posture-gait",
          "swap_group": "swap.pg.hips",
          "level": 2
        }
      ]
    },
    {
      "id": "swap.pg.walk",
      "programme": "posture-gait",
      "track": "lifestyle",
      "members": [
        "pg.l3.line_walk",
        "pg.l3.arm_swing",
        "pg.l4.real_walk",
        "pg.l4.transitions",
        "pg.l4.heels",
        "pg.l3.mirror_review"
      ],
      "alternates": [
        {
          "id": "alt.pg.hall_walk",
          "title": "Indoor walk with one cue",
          "minutes": 5,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Walk a hallway or room for a few minutes.",
            "Hold one cue only (e.g. soft knees or relaxed shoulders)."
          ],
          "why": "Practice without needing to go outside.",
          "mistakes": [
            "Changing several things at once."
          ],
          "programme": "posture-gait",
          "swap_group": "swap.pg.walk",
          "level": 3
        }
      ]
    },
    {
      "id": "swap.voice.base",
      "programme": "voice",
      "track": "lifestyle",
      "members": [
        "voice.l1.hydrate",
        "voice.l1.breath",
        "voice.l1.warmup"
      ],
      "alternates": [
        {
          "id": "alt.voice.straw",
          "title": "Straw phonation",
          "minutes": 3,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Hum through a drinking straw, easy and quiet.",
            "Glide gently up and down; stop if strained."
          ],
          "why": "A gentle warm-up option.",
          "mistakes": [
            "Pushing volume."
          ],
          "programme": "voice",
          "swap_group": "swap.voice.base",
          "level": 1
        },
        {
          "id": "alt.voice.lip_trill",
          "title": "Lip trills",
          "minutes": 3,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Let the lips buzz on a steady breath.",
            "Add an easy glide; stop if strained."
          ],
          "why": "Another low-effort warm-up.",
          "mistakes": [
            "Holding the breath."
          ],
          "programme": "voice",
          "swap_group": "swap.voice.base",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.voice.resonance",
      "programme": "voice",
      "track": "lifestyle",
      "members": [
        "voice.l2.resonance_hum",
        "voice.l2.flow",
        "voice.l3.soft_intensity"
      ],
      "alternates": [
        {
          "id": "alt.voice.trill_vowel",
          "title": "Lip trill into a vowel",
          "minutes": 3,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Start a lip trill, then open to 'ah' keeping the same ease.",
            "Repeat on a few vowels."
          ],
          "why": "Keeps easy onset while practising resonance.",
          "mistakes": [
            "Forcing the transition."
          ],
          "programme": "voice",
          "swap_group": "swap.voice.resonance",
          "level": 2
        }
      ]
    },
    {
      "id": "swap.voice.pitch",
      "programme": "voice",
      "track": "lifestyle",
      "members": [
        "voice.l3.find_range",
        "voice.l3.pitch_glides",
        "voice.l4.intonation"
      ],
      "alternates": [
        {
          "id": "alt.voice.ng_siren",
          "title": "Gentle sirens on 'ng'",
          "minutes": 3,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Glide up and down on 'ng' within the comfortable range.",
            "Keep it quiet; stop if it hurts."
          ],
          "why": "Range work with low strain.",
          "mistakes": [
            "Going beyond the comfortable range."
          ],
          "programme": "voice",
          "swap_group": "swap.voice.pitch",
          "level": 3
        }
      ]
    },
    {
      "id": "swap.voice.carry",
      "programme": "voice",
      "track": "lifestyle",
      "members": [
        "voice.l4.reading",
        "voice.l5.conversation"
      ],
      "alternates": [
        {
          "id": "alt.voice.memo",
          "title": "One-minute voice memo",
          "minutes": 2,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Record a one-minute memo in the target voice.",
            "Listen back once; note one thing."
          ],
          "why": "Carryover practice when no one is around.",
          "mistakes": [
            "Judging every recording."
          ],
          "programme": "voice",
          "swap_group": "swap.voice.carry",
          "level": 4
        }
      ]
    },
    {
      "id": "swap.style.daily",
      "programme": "style",
      "track": "lifestyle",
      "members": [
        "style.l3.outfit",
        "style.l4.accessories",
        "style.l3.fit_check"
      ],
      "alternates": [
        {
          "id": "alt.style.repeat",
          "title": "Repeat a saved outfit",
          "minutes": 1,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Pick an outfit already worn and liked.",
            "Change one detail if you want."
          ],
          "why": "Fast option on busy days.",
          "mistakes": [
            "Treating repeats as failures."
          ],
          "programme": "style",
          "swap_group": "swap.style.daily",
          "level": 3
        }
      ]
    },
    {
      "id": "swap.style.care",
      "programme": "style",
      "track": "lifestyle",
      "members": [
        "style.l2.care",
        "style.l2.next_buy",
        "style.l4.season_review"
      ],
      "alternates": [
        {
          "id": "alt.style.mend",
          "title": "Fix one item",
          "minutes": 10,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Pick one item needing care (lint, loose button, crease).",
            "Fix it and put it back."
          ],
          "why": "Small care keeps the wardrobe usable.",
          "mistakes": [
            "Starting several repairs at once."
          ],
          "programme": "style",
          "swap_group": "swap.style.care",
          "level": 2
        }
      ]
    },
    {
      "id": "swap.decor.daily",
      "programme": "decor",
      "track": "lifestyle",
      "members": [
        "decor.l1.reset",
        "decor.l1.declutter"
      ],
      "alternates": [
        {
          "id": "alt.decor.surface",
          "title": "Five-minute surface clear",
          "minutes": 5,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Clear one surface fully.",
            "Put items where they live or in a box to sort later."
          ],
          "why": "Short version of the reset.",
          "mistakes": [
            "Moving clutter to another surface."
          ],
          "programme": "decor",
          "swap_group": "swap.decor.daily",
          "level": 1
        },
        {
          "id": "alt.decor.bed",
          "title": "Bed and laundry reset",
          "minutes": 5,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Make the bed.",
            "Gather laundry into one basket."
          ],
          "why": "Quick visual reset.",
          "mistakes": [
            "Leaving laundry on chairs."
          ],
          "programme": "decor",
          "swap_group": "swap.decor.daily",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.decor.project",
      "programme": "decor",
      "track": "lifestyle",
      "members": [
        "decor.l3.project",
        "decor.l3.budget",
        "decor.l4.review"
      ],
      "alternates": [
        {
          "id": "alt.decor.refs",
          "title": "Save three reference photos",
          "minutes": 5,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Find three photos of rooms in your chosen style.",
            "Note one idea you can try."
          ],
          "why": "Planning step when no time for project work.",
          "mistakes": [
            "Buying immediately from inspiration."
          ],
          "programme": "decor",
          "swap_group": "swap.decor.project",
          "level": 3
        }
      ]
    },
    {
      "id": "swap.mk.base",
      "programme": "makeup",
      "track": "lifestyle",
      "members": [
        "mk.l1.prep",
        "mk.l1.tint",
        "mk.l1.conceal",
        "mk.l1.brows",
        "mk.l1.lip"
      ],
      "alternates": [
        {
          "id": "alt.mk.minimal",
          "title": "Minimal: SPF and tinted lip",
          "minutes": 2,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Moisturiser and SPF as usual.",
            "Tinted lip balm only."
          ],
          "why": "Quickest look option.",
          "mistakes": [
            "Skipping SPF."
          ],
          "programme": "makeup",
          "swap_group": "swap.mk.base",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.mk.detail",
      "programme": "makeup",
      "track": "lifestyle",
      "members": [
        "mk.l2.blush",
        "mk.l2.mascara",
        "mk.l2.light_contour",
        "mk.l2.lashes",
        "mk.l3.soft_liner"
      ],
      "alternates": [
        {
          "id": "alt.mk.blush_only",
          "title": "Blush only",
          "minutes": 2,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Tap cream blush high on the cheeks.",
            "Blend edges."
          ],
          "why": "One-step colour.",
          "mistakes": [
            "Too much at once."
          ],
          "programme": "makeup",
          "swap_group": "swap.mk.detail",
          "level": 2
        },
        {
          "id": "alt.mk.brow_lash",
          "title": "Brows and clear lash gel",
          "minutes": 2,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Brush brows up with gel.",
            "Comb clear gel through lashes."
          ],
          "why": "Definition without mascara.",
          "mistakes": [
            "Sharing eye products."
          ],
          "safety": "Do not share eye products (FDA).",
          "programme": "makeup",
          "swap_group": "swap.mk.detail",
          "level": 2
        }
      ]
    },
    {
      "id": "swap.mk.looks",
      "programme": "makeup",
      "track": "lifestyle",
      "members": [
        "mk.l3.soft_look",
        "mk.l3.femboy_look"
      ],
      "alternates": [
        {
          "id": "alt.mk.quick_look",
          "title": "Quick level-1 look",
          "minutes": 8,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Tint, spot concealer, brow gel.",
            "Tinted lip."
          ],
          "why": "Short version of a full look.",
          "mistakes": [
            "Rushing blending."
          ],
          "programme": "makeup",
          "swap_group": "swap.mk.looks",
          "level": 3
        }
      ]
    },
    {
      "id": "swap.mk.care",
      "programme": "makeup",
      "track": "lifestyle",
      "members": [
        "mk.l4.remove",
        "mk.l4.hygiene"
      ],
      "alternates": [
        {
          "id": "alt.mk.balm_remove",
          "title": "Cleansing balm removal",
          "minutes": 3,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Massage balm over dry skin to dissolve makeup.",
            "Emulsify with water, rinse, then cleanse."
          ],
          "why": "Removal option for longer-wear makeup.",
          "mistakes": [
            "Going to bed in makeup (AAD)."
          ],
          "programme": "makeup",
          "swap_group": "swap.mk.care",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.sw.pf",
      "programme": "sexual-wellness",
      "track": "sexual",
      "members": [
        "sw.l1.pf_long",
        "sw.l1.pf_quick",
        "sw.l2.pf_positions",
        "sw.l4.pf_maintain",
        "sw.l2.functional"
      ],
      "alternates": [
        {
          "id": "alt.sw.pf_lying",
          "title": "Lying-down pelvic floor squeeze",
          "minutes": 5,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Lie on your back, knees bent.",
            "Squeeze and lift, hold, then fully relax; repeat.",
            "Breathe normally."
          ],
          "why": "Easiest position, useful on low-energy days.",
          "mistakes": [
            "Holding the breath.",
            "Squeezing buttocks or thighs."
          ],
          "programme": "sexual-wellness",
          "swap_group": "swap.sw.pf",
          "level": 1
        },
        {
          "id": "alt.sw.pf_standing",
          "title": "Standing pelvic floor squeeze",
          "minutes": 5,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Stand tall, feet hip-width.",
            "Squeeze and lift, hold, then fully relax; repeat."
          ],
          "why": "Builds control in an everyday position.",
          "mistakes": [
            "Not relaxing fully between holds."
          ],
          "programme": "sexual-wellness",
          "swap_group": "swap.sw.pf",
          "level": 1
        },
        {
          "id": "alt.sw.pf_short",
          "title": "Short pelvic floor set",
          "minutes": 2,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Do a few slow holds then a few quick squeezes.",
            "Relax fully between each."
          ],
          "why": "Keeps the habit on busy days.",
          "mistakes": [
            "Rushing the relax phase."
          ],
          "programme": "sexual-wellness",
          "swap_group": "swap.sw.pf",
          "level": 1
        }
      ]
    },
    {
      "id": "swap.sw.relax",
      "programme": "sexual-wellness",
      "track": "sexual",
      "members": [
        "sw.l1.reverse",
        "sw.l3.timer"
      ],
      "alternates": [
        {
          "id": "alt.sw.belly_breath",
          "title": "Diaphragmatic breathing",
          "minutes": 5,
          "frequency": {
            "type": "swap_only"
          },
          "how_to": [
            "Lie or sit comfortably, one hand on the belly.",
            "Breathe in slowly letting the belly rise; breathe out fully and let the pelvic floor relax."
          ],
          "why": "Relaxation alternative to reverse Kegels or a timed session.",
          "mistakes": [
            "Forcing the breath."
          ],
          "programme": "sexual-wellness",
          "swap_group": "swap.sw.relax",
          "level": 1
        }
      ]
    }
  ]
}
```

## No swap (remove only)

```json
{
  "block": "table",
  "id": "swap.no_swap",
  "rows": [
    {
      "task": "skin.l3.patch_test",
      "reason": "safety check"
    },
    {
      "task": "bh.l3.patch",
      "reason": "safety check"
    },
    {
      "task": "bh.l2.direction_map",
      "reason": "one-off setup"
    },
    {
      "task": "bh.l4.ipl_suitability",
      "reason": "safety check"
    },
    {
      "task": "bh.l4.ipl_test",
      "reason": "safety check"
    },
    {
      "task": "voice.l1.baseline",
      "reason": "one-off recording"
    },
    {
      "task": "voice.l5.monthly_compare",
      "reason": "comparison needs the same task"
    },
    {
      "task": "voice.l5.slp",
      "reason": "professional referral"
    },
    {
      "task": "voice.l2.session_cap",
      "reason": "rule, not a planned task"
    },
    {
      "task": "style.l1.measure",
      "reason": "one-off"
    },
    {
      "task": "style.l1.inventory",
      "reason": "one-off"
    },
    {
      "task": "style.l1.edit",
      "reason": "one-off"
    },
    {
      "task": "style.l2.palette",
      "reason": "one-off choice"
    },
    {
      "task": "decor.l1.choose",
      "reason": "one-off choice"
    },
    {
      "task": "decor.l2.lighting",
      "reason": "one-off"
    },
    {
      "task": "decor.l2.textiles",
      "reason": "one-off"
    },
    {
      "task": "decor.l4.display",
      "reason": "one-off"
    },
    {
      "task": "sw.l1.gear_care",
      "reason": "hygiene after use"
    },
    {
      "task": "sw.l2.hygiene",
      "reason": "hygiene after use"
    },
    {
      "task": "sw.l3.rest_day",
      "reason": "rule, not a planned task"
    },
    {
      "task": "sw.l4.gear_audit",
      "reason": "safety check"
    }
  ]
}
```

## Engine changes needed (for the engineer)

```json
{
  "block": "table",
  "id": "swap.engine_notes",
  "rows": [
    {
      "step": 1,
      "where": "contentSeed.ts task import",
      "change": "set data.category = swap.task_groups[t.id] ?? t.programme (subCategoryOf then works unchanged)."
    },
    {
      "step": 2,
      "where": "contentSeed.ts",
      "change": "import every alternate in swap_groups[].alternates as a library entry: track from group.track, level from alternate.level, data.source='content', data.category=swap_group, data.frequency={type:'swap_only'}."
    },
    {
      "step": 3,
      "where": "programme.ts dueTasks/activeTasks",
      "change": "never schedule frequency.type 'swap_only'."
    },
    {
      "step": 4,
      "where": "service.ts replaceInPlan",
      "change": "eligible must also include swap_only entries whose programme is active (prog.programmes) and level <= track phase. Today they would be dropped by the inUse filter."
    },
    {
      "step": 5,
      "where": "service.ts replaceInPlan",
      "change": "tasks in swap.no_swap keep the existing 'can be removed but not swapped' message instead of 'No alternative available'."
    }
  ]
}
```

## Sources

- [S1] NHS: Ingrown hairs: https://www.nhs.uk/conditions/ingrown-hairs/
- [S2] FDA: Eye Cosmetic Safety: https://www.fda.gov/cosmetics/cosmetic-products/eye-cosmetic-safety
- [S3] AAD: Skin care in your 20s: https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-in-your-20s
- [S4] NHS Dynamic Health: Pelvic floor exercises for men: https://dynamichealth.nhs.uk/help-and-advice/pelvic-health/pelvic-floor-exercises-for-men/

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "NHS: Ingrown hairs",
      "url": "https://www.nhs.uk/conditions/ingrown-hairs/"
    },
    {
      "id": "S2",
      "title": "FDA: Eye Cosmetic Safety",
      "url": "https://www.fda.gov/cosmetics/cosmetic-products/eye-cosmetic-safety"
    },
    {
      "id": "S3",
      "title": "AAD: Skin care in your 20s",
      "url": "https://www.aad.org/public/everyday-care/skin-care-basics/care/skin-care-in-your-20s"
    },
    {
      "id": "S4",
      "title": "NHS Dynamic Health: Pelvic floor exercises for men",
      "url": "https://dynamichealth.nhs.uk/help-and-advice/pelvic-health/pelvic-floor-exercises-for-men/"
    }
  ]
}
```
