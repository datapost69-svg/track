# Skincare product picks (UK)

Recommendations data for skincare.md and body-hair.md tasks. Each product has `offers` (one per shop). LOOKFANTASTIC and Cult Beauty offers come from product pages fetched with curl on 2026-11-20 (structured offer price). Amazon UK and Superdrug offers come from pages loaded with WebFetch the same day. Boots pages are bot-gated, so Boots offers come from search results only and carry `verified: false`, `price_verified: false`. `price_gbp_from` is the lowest verified offer price. `fragrance_free` is derived from the INCI list on the page (Parfum/Fragrance/Aroma present = false); 'unknown' where the page shows no INCI. `non_comedogenic` and `vegan` are true only where the page text states it, otherwise null (not stated). `price_per_ml` is per ml or per g as `size_unit` says.

```json
{
  "block": "programme",
  "id": "skincare-products",
  "track": "lifestyle",
  "title": "Skincare product picks",
  "region": "UK",
  "categories": [
    "cleanser",
    "toner",
    "moisturiser",
    "spf",
    "exfoliant",
    "retinoid",
    "vitamin_c",
    "serum",
    "eye",
    "lip",
    "body",
    "bodyhair_aftercare"
  ]
}
```

## Products

```json
{
  "block": "products",
  "products": [
    {
      "id": "sp.cl.cerave_hydrating",
      "name": "CeraVe Hydrating Cleanser with Hyaluronic Acid for Normal to Dry Skin 236ml",
      "brand": "CeraVe",
      "category": "cleanser",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "ceramides",
        "hyaluronic acid"
      ],
      "why": "Non-foaming cleanser for normal to dry skin.",
      "texture": "lotion",
      "cautions": "None beyond patch test.",
      "size_ml_or_g": 236.0,
      "size_unit": "ml",
      "price_gbp_from": 7.1,
      "price_per_ml_from": 0.03,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/cerave-hydrating-cleanser-with-hyaluronic-acid-for-normal-to-dry-skin-236ml/11798700/",
          "price_gbp": 12.5,
          "size": "236ml",
          "price_per_ml": 0.053,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/cerave-hydrating-cleanser-with-hyaluronic-acid-for-normal-to-dry-skin-236ml/11798700/",
          "price_gbp": 12.5,
          "size": "236ml",
          "price_per_ml": 0.053,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Amazon UK",
          "url": "https://www.amazon.co.uk/dp/B07C5R51Q9",
          "price_gbp": 7.1,
          "size": "236ml",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "availability": "in stock",
          "price_per_ml": 0.03,
          "last_checked": "2026-11-20"
        },
        {
          "retailer": "Superdrug",
          "url": "https://www.superdrug.com/skin/face-wash/cerave-hydrating-cleanser-with-hyaluronic-acid-for-dry-skin-236ml/p/769990",
          "price_gbp": 8.29,
          "size": "236ml",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "availability": "page says no longer available online",
          "price_per_ml": 0.035,
          "last_checked": "2026-11-20"
        },
        {
          "retailer": "Boots",
          "url": "https://www.boots.com/cerave-hydrating-cleanser-236ml-10246701",
          "price_gbp": 12.5,
          "size": "236ml",
          "verified": false,
          "price_verified": false,
          "verified_via": "search result only (curl bot challenge, WebFetch 500)",
          "availability": "search snippet says sold out",
          "price_per_ml": 0.053,
          "last_checked": "2026-11-20"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": true,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "normal",
        "sensitive"
      ],
      "links_tasks": [
        "skin.l1.cleanse_am",
        "skin.l1.cleanse_pm"
      ]
    },
    {
      "id": "sp.cl.cerave_foaming",
      "name": "CeraVe Foaming Cleanser with Niacinamide for Normal to Oily Skin 236ml",
      "brand": "CeraVe",
      "category": "cleanser",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "niacinamide",
        "ceramides"
      ],
      "why": "Gel-to-foam cleanser for normal to oily skin.",
      "texture": "gel-foam",
      "cautions": "Can feel drying on dry patches.",
      "size_ml_or_g": 236.0,
      "size_unit": "ml",
      "price_gbp_from": 12.5,
      "price_per_ml_from": 0.053,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/cerave-foaming-cleanser-with-niacinamide-for-normal-to-oily-skin-236ml/11798698/",
          "price_gbp": 12.5,
          "size": "236ml",
          "price_per_ml": 0.053,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/cerave-foaming-cleanser-with-niacinamide-for-normal-to-oily-skin-236ml/11798698/",
          "price_gbp": 12.5,
          "size": "236ml",
          "price_per_ml": 0.053,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": true,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination",
        "normal"
      ],
      "links_tasks": [
        "skin.l1.cleanse_am",
        "skin.l1.cleanse_pm"
      ]
    },
    {
      "id": "sp.cl.lrp_toleriane",
      "name": "La Roche-Posay Toleriane Dermo-Cleanser 200ml",
      "brand": "La Roche-Posay",
      "category": "cleanser",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "thermal spring water",
        "glycerin"
      ],
      "why": "Minimal-ingredient cleanser made for sensitive skin.",
      "texture": "milk/lotion",
      "cautions": "None beyond patch test.",
      "size_ml_or_g": 200.0,
      "size_unit": "ml",
      "price_gbp_from": 11.55,
      "price_per_ml_from": 0.058,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/la-roche-posay-toleriane-dermo-cleanser-200ml/11091885/",
          "price_gbp": 11.55,
          "size": "200ml",
          "price_per_ml": 0.058,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/la-roche-posay-toleriane-dermo-cleanser-200ml/11091885/",
          "price_gbp": 12.38,
          "size": "200ml",
          "price_per_ml": 0.062,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "sensitive",
        "dry",
        "normal"
      ],
      "links_tasks": [
        "skin.l1.cleanse_am",
        "skin.l1.cleanse_pm"
      ]
    },
    {
      "id": "sp.cl.lrp_effaclar",
      "name": "La Roche-Posay Effaclar Purifying Foaming Gel Cleanser for Oily, Blemish-Prone Skin 200ml",
      "brand": "La Roche-Posay",
      "category": "cleanser",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "zinc PCA"
      ],
      "why": "Foaming gel cleanser for oily, blemish-prone skin.",
      "texture": "gel-foam",
      "cautions": "Contains fragrance (INCI); skip if sensitive.",
      "size_ml_or_g": 200.0,
      "size_unit": "ml",
      "price_gbp_from": 11.55,
      "price_per_ml_from": 0.058,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/la-roche-posay-effaclar-purifying-foaming-gel-cleanser-for-oily-blemish-prone-skin-200ml/11091822/",
          "price_gbp": 11.55,
          "size": "200ml",
          "price_per_ml": 0.058,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/la-roche-posay-effaclar-purifying-foaming-gel-cleanser-for-oily-blemish-prone-skin-200ml/11091822/",
          "price_gbp": 12.38,
          "size": "200ml",
          "price_per_ml": 0.062,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination"
      ],
      "links_tasks": [
        "skin.l1.cleanse_am",
        "skin.l1.cleanse_pm"
      ]
    },
    {
      "id": "sp.cl.lancome_mousse",
      "name": "Lancôme Crème Mousse Confort Creamy Foaming Cleanser 125ml",
      "brand": "Lancôme",
      "category": "cleanser",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Creamy foaming cleanser marketed for dry skin.",
      "texture": "cream-foam",
      "cautions": "Ingredient list not shown on retailer page; fragrance unknown.",
      "size_ml_or_g": 125.0,
      "size_unit": "ml",
      "price_gbp_from": 21.7,
      "price_per_ml_from": 0.174,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/lancome-creme-mousse-confort-creamy-foaming-cleanser-125ml/11077875/",
          "price_gbp": 21.7,
          "size": "125ml",
          "price_per_ml": 0.174,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": "unknown",
      "fragrance_free_basis": "not stated",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "normal"
      ],
      "links_tasks": [
        "skin.l1.cleanse_am",
        "skin.l1.cleanse_pm"
      ]
    },
    {
      "id": "sp.tn.anua_heartleaf",
      "name": "Anua Heartleaf 77% Soothing Toner 250ml",
      "brand": "Anua",
      "category": "toner",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "77% heartleaf extract"
      ],
      "why": "Watery hydrating toner.",
      "texture": "watery",
      "cautions": "Optional step; not required by the routine.",
      "size_ml_or_g": 250.0,
      "size_unit": "ml",
      "price_gbp_from": 19.0,
      "price_per_ml_from": 0.076,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/anua-heartleaf-77-soothing-toner-250ml/16201622/",
          "price_gbp": 19.0,
          "size": "250ml",
          "price_per_ml": 0.076,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/anua-heartleaf-77-soothing-toner-250ml/16201622/",
          "price_gbp": 19.0,
          "size": "250ml",
          "price_per_ml": 0.076,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "heartleaf (Houttuynia cordata) extract",
          "pct": 77
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": true,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "sensitive",
        "combination",
        "oily",
        "normal"
      ],
      "links_tasks": [
        "skin.l1.cleanse_pm"
      ]
    },
    {
      "id": "sp.tn.tirtir_milk",
      "name": "TIRTIR Milk Skin Toner 150ml",
      "brand": "TIRTIR",
      "category": "toner",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "ceramides",
        "peptides",
        "rice bran extract"
      ],
      "why": "Milky hydrating toner.",
      "texture": "milky",
      "cautions": "Optional step.",
      "size_ml_or_g": 150.0,
      "size_unit": "ml",
      "price_gbp_from": 20.0,
      "price_per_ml_from": 0.133,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/tirtir-milk-skin-toner-150ml/17074478/",
          "price_gbp": 20.0,
          "size": "150ml",
          "price_per_ml": 0.133,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "normal",
        "sensitive"
      ],
      "links_tasks": [
        "skin.l1.cleanse_pm"
      ]
    },
    {
      "id": "sp.tn.elemis_apricot",
      "name": "Elemis Soothing Apricot Toner 200ml",
      "brand": "Elemis",
      "category": "toner",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "apricot extract",
        "vitamins A, B, C (per page)"
      ],
      "why": "Hydrating toner.",
      "texture": "watery",
      "cautions": "Contains fragrance (INCI).",
      "size_ml_or_g": 200.0,
      "size_unit": "ml",
      "price_gbp_from": 22.5,
      "price_per_ml_from": 0.113,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/elemis-soothing-apricot-toner-200ml/14298863/",
          "price_gbp": 22.5,
          "size": "200ml",
          "price_per_ml": 0.113,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/elemis-soothing-apricot-toner-200ml/14298863/",
          "price_gbp": 22.5,
          "size": "200ml",
          "price_per_ml": 0.113,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "normal"
      ],
      "links_tasks": [
        "skin.l1.cleanse_pm"
      ]
    },
    {
      "id": "sp.tn.clinique_cl1",
      "name": "Clinique Clarifying Lotion 1 400ml",
      "brand": "Clinique",
      "category": "toner",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "salicylic acid",
        "witch hazel",
        "alcohol denat."
      ],
      "why": "Exfoliating toner (salicylic acid per INCI).",
      "texture": "watery",
      "cautions": "Contains denatured alcohol and salicylic acid: treat as an active, not on retinoid nights; can dry or sting.",
      "size_ml_or_g": 400.0,
      "size_unit": "ml",
      "price_gbp_from": 40.0,
      "price_per_ml_from": 0.1,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/clinique-clarifying-lotion-1-400ml/11144463/",
          "price_gbp": 40.0,
          "size": "400ml",
          "price_per_ml": 0.1,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination",
        "normal"
      ],
      "links_tasks": [
        "skin.l3.acid_weekly"
      ]
    },
    {
      "id": "sp.mo.cerave_cream",
      "name": "CeraVe Moisturising Cream Tube with Ceramides for Dry to Very Dry Skin 50ml",
      "brand": "CeraVe",
      "category": "moisturiser",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "ceramides",
        "hyaluronic acid"
      ],
      "why": "Rich cream for dry to very dry skin, face and body.",
      "texture": "cream",
      "cautions": "Heavy for oily T-zones.",
      "size_ml_or_g": 50.0,
      "size_unit": "ml",
      "price_gbp_from": 7.0,
      "price_per_ml_from": 0.14,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/cerave-moisturising-cream-tube-with-ceramides-for-dry-to-very-dry-skin-50ml/11798694/",
          "price_gbp": 7.0,
          "size": "50ml",
          "price_per_ml": 0.14,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/cerave-moisturising-cream-tube-with-ceramides-for-dry-to-very-dry-skin-50ml/11798694/",
          "price_gbp": 7.0,
          "size": "50ml",
          "price_per_ml": 0.14,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "sensitive"
      ],
      "links_tasks": [
        "skin.l1.moisturise",
        "skin.l3.barrier"
      ]
    },
    {
      "id": "sp.mo.cerave_oilcontrol",
      "name": "CeraVe Oil Control Moisturising Gel-Cream With Oil Absorbing Technology and Ceramides for Combination and Oily Skin 52ml",
      "brand": "CeraVe",
      "category": "moisturiser",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "ceramides",
        "oil-absorbing technology (per page)"
      ],
      "why": "Light gel-cream with a matte finish for oily/combination skin.",
      "texture": "gel-cream",
      "cautions": "None beyond patch test.",
      "size_ml_or_g": 52.0,
      "size_unit": "ml",
      "price_gbp_from": 17.0,
      "price_per_ml_from": 0.327,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/cerave-oil-control-moisturising-gel-cream-with-oil-absorbing-technology-and-ceramides-for-combination-and-oily-skin-52ml/15408246/",
          "price_gbp": 17.0,
          "size": "52ml",
          "price_per_ml": 0.327,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": true,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination"
      ],
      "links_tasks": [
        "skin.l1.moisturise"
      ]
    },
    {
      "id": "sp.mo.lrp_toleriane_fluid",
      "name": "La Roche-Posay Toleriane Dermallergo Soothing Fluid Moisturiser For Sensitive Skin 40ml",
      "brand": "La Roche-Posay",
      "category": "moisturiser",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "thermal spring water"
      ],
      "why": "Light fluid made for sensitive skin.",
      "texture": "fluid",
      "cautions": "None beyond patch test.",
      "size_ml_or_g": 40.0,
      "size_unit": "ml",
      "price_gbp_from": 16.1,
      "price_per_ml_from": 0.403,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/la-roche-posay-toleriane-dermallergo-soothing-fluid-moisturiser-for-sensitive-skin-40ml/11855110/",
          "price_gbp": 16.1,
          "size": "40ml",
          "price_per_ml": 0.403,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/la-roche-posay-toleriane-dermallergo-soothing-fluid-moisturiser-for-sensitive-skin-40ml/11855110/",
          "price_gbp": 17.25,
          "size": "40ml",
          "price_per_ml": 0.431,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "sensitive",
        "normal",
        "combination"
      ],
      "links_tasks": [
        "skin.l1.moisturise",
        "skin.l3.barrier"
      ]
    },
    {
      "id": "sp.mo.cetaphil_daily",
      "name": "Cetaphil Daily Hydrating Moisturiser 88ml",
      "brand": "Cetaphil",
      "category": "moisturiser",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "hyaluronic acid"
      ],
      "why": "Lightweight daily lotion.",
      "texture": "lotion",
      "cautions": "None beyond patch test.",
      "size_ml_or_g": 88.0,
      "size_unit": "ml",
      "price_gbp_from": 16.5,
      "price_per_ml_from": 0.188,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/cetaphil-daily-hydrating-moisturiser-88ml/13105756/",
          "price_gbp": 16.5,
          "size": "88ml",
          "price_per_ml": 0.188,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": true,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "normal",
        "combination",
        "oily"
      ],
      "links_tasks": [
        "skin.l1.moisturise"
      ]
    },
    {
      "id": "sp.mo.ole_strength",
      "name": "Ole Henriksen Strength Peptide Barrier Boost Moisturiser with Hyaluronic Acid and Niacinamide 50ml",
      "brand": "Ole Henriksen",
      "category": "moisturiser",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "peptides",
        "ceramides",
        "hyaluronic acid",
        "niacinamide"
      ],
      "why": "Balm-to-gel moisturiser.",
      "texture": "balm-gel",
      "cautions": "Contains fragrance (INCI); skip if sensitive.",
      "size_ml_or_g": 50.0,
      "size_unit": "ml",
      "price_gbp_from": 34.4,
      "price_per_ml_from": 0.688,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/ole-henriksen-strength-trainer-peptide-boost-moisturiser-50ml/14887423/",
          "price_gbp": 34.4,
          "size": "50ml",
          "price_per_ml": 0.688,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/ole-henriksen-strength-trainer-peptide-boost-moisturiser-50ml/14887423/",
          "price_gbp": 42.0,
          "size": "50ml",
          "price_per_ml": 0.84,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "normal",
        "dry",
        "combination"
      ],
      "links_tasks": [
        "skin.l1.moisturise"
      ]
    },
    {
      "id": "sp.spf.lrp_uvmune",
      "name": "La Roche-Posay Anthelios UVMune 400 Invisible Fluid Non-Perfumed Suncream SPF50+ 50ml",
      "brand": "La Roche-Posay",
      "category": "spf",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "Mexoryl 400 filter"
      ],
      "why": "Non-perfumed SPF50+ fluid, UVA/UVB.",
      "texture": "fluid",
      "cautions": "Reapply every 2 h outdoors.",
      "size_ml_or_g": 50.0,
      "size_unit": "ml",
      "price_gbp_from": 13.3,
      "price_per_ml_from": 0.266,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/la-roche-posay-anthelios-uvmune-400-invisible-fluid-non-perfumed-suncream-spf50-50ml/13494906/",
          "price_gbp": 14.7,
          "size": "50ml",
          "price_per_ml": 0.294,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/la-roche-posay-anthelios-uvmune-400-invisible-fluid-non-perfumed-suncream-spf50-50ml/13494906/",
          "price_gbp": 15.75,
          "size": "50ml",
          "price_per_ml": 0.315,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Amazon UK",
          "url": "https://www.amazon.co.uk/dp/B09SLF5ZH8",
          "price_gbp": 13.3,
          "size": "50ml",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "availability": "in stock",
          "price_per_ml": 0.266,
          "last_checked": "2026-11-20"
        },
        {
          "retailer": "Superdrug",
          "url": "https://www.superdrug.com/skin/sun-care/expert-sensitive-suncare/la-roche-posay-anthelios-uvmune-invisible-fluid-suncream-spf50-50ml/p/817522",
          "price_gbp": 15.74,
          "size": "50ml",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "availability": "page says no longer available online",
          "price_per_ml": 0.315,
          "last_checked": "2026-11-20"
        },
        {
          "retailer": "Boots",
          "url": "https://www.boots.com/la-roche-posay-anthelios-uvmune-400-invisible-fluid-spf50-50ml-10306562",
          "price_gbp": null,
          "size": "50ml",
          "verified": false,
          "price_verified": false,
          "verified_via": "search result only (curl bot challenge)",
          "availability": "unknown",
          "price_per_ml": null,
          "last_checked": "2026-11-20"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": 50,
      "pa_rating": "PA++++",
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "oily",
        "combination",
        "sensitive",
        "normal"
      ],
      "links_tasks": [
        "skin.l1.spf"
      ]
    },
    {
      "id": "sp.spf.lrp_oilcontrol",
      "name": "La Roche-Posay Anthelios Oil Control Fluid SPF50+ for Oily Blemish-Prone Skin 50ml",
      "brand": "La Roche-Posay",
      "category": "spf",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "mattifying powders (per page)"
      ],
      "why": "Mattifying SPF50+ for oily skin.",
      "texture": "fluid",
      "cautions": "Contains fragrance (INCI).",
      "size_ml_or_g": 50.0,
      "size_unit": "ml",
      "price_gbp_from": 15.4,
      "price_per_ml_from": 0.308,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/la-roche-posay-anthelios-oil-control-fluid-spf50-for-oily-blemish-prone-skin-50ml/14239222/",
          "price_gbp": 15.4,
          "size": "50ml",
          "price_per_ml": 0.308,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/la-roche-posay-anthelios-oil-control-fluid-spf50-for-oily-blemish-prone-skin-50ml/14239222/",
          "price_gbp": 16.5,
          "size": "50ml",
          "price_per_ml": 0.33,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": 50,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination"
      ],
      "links_tasks": [
        "skin.l1.spf"
      ]
    },
    {
      "id": "sp.spf.cerave_am",
      "name": "CeraVe AM Facial Moisturising Lotion SPF50 for Normal to Dry Skin 52ml",
      "brand": "CeraVe",
      "category": "spf",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "ceramides",
        "niacinamide"
      ],
      "why": "Moisturiser plus SPF50 in one step.",
      "texture": "cream",
      "cautions": "Too rich for some oily skin.",
      "size_ml_or_g": 52.0,
      "size_unit": "ml",
      "price_gbp_from": 17.0,
      "price_per_ml_from": 0.327,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/cerave-am-facial-moisturising-lotion-spf50-for-normal-to-dry-skin-52ml/13785964/",
          "price_gbp": 17.0,
          "size": "52ml",
          "price_per_ml": 0.327,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/cerave-am-facial-moisturising-lotion-spf50-for-normal-to-dry-skin-52ml/13785964/",
          "price_gbp": 17.0,
          "size": "52ml",
          "price_per_ml": 0.327,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": 50,
      "pa_rating": null,
      "non_comedogenic": true,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "normal",
        "sensitive"
      ],
      "links_tasks": [
        "skin.l1.spf",
        "skin.l1.moisturise"
      ]
    },
    {
      "id": "sp.spf.boj_relief",
      "name": "Beauty of Joseon Relief Sun Rice + Probiotics SPF50+ 50ml",
      "brand": "Beauty of Joseon",
      "category": "spf",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "rice extract",
        "probiotics"
      ],
      "why": "Light SPF50+ cream, no white cast per page.",
      "texture": "light cream",
      "cautions": "Check the pack for UK labelling and SPF/UVA marks.",
      "size_ml_or_g": 50.0,
      "size_unit": "ml",
      "price_gbp_from": 11.48,
      "price_per_ml_from": 0.23,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/beauty-of-joseon-relief-sun-rice-probiotics-spf50-50ml/15443553/",
          "price_gbp": 11.48,
          "size": "50ml",
          "price_per_ml": 0.23,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/beauty-of-joseon-relief-sun-rice-probiotics-spf50-50ml/15443553/",
          "price_gbp": 15.5,
          "size": "50ml",
          "price_per_ml": 0.31,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": 50,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "sensitive",
        "normal",
        "combination"
      ],
      "links_tasks": [
        "skin.l1.spf"
      ]
    },
    {
      "id": "sp.spf.skinceuticals_ufuv",
      "name": "SkinCeuticals Ultra Facial UV Defense SPF50 Sunscreen Protection 30ml",
      "brand": "SkinCeuticals",
      "category": "spf",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "titanium dioxide",
        "organic UV filters"
      ],
      "why": "Broad-spectrum SPF50 moisturiser.",
      "texture": "lotion",
      "cautions": "High price per ml.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 50.0,
      "price_per_ml_from": 1.667,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/skinceuticals-ultra-facial-uv-defense-spf50-sunscreen-protection-30ml/11705736/",
          "price_gbp": 50.0,
          "size": "30ml",
          "price_per_ml": 1.667,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/skinceuticals-ultra-facial-uv-defense-spf50-sunscreen-protection-30ml/11705736/",
          "price_gbp": 50.0,
          "size": "30ml",
          "price_per_ml": 1.667,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": 50,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "normal",
        "dry",
        "combination"
      ],
      "links_tasks": [
        "skin.l1.spf"
      ]
    },
    {
      "id": "sp.spf.supergoop_unseen",
      "name": "Supergoop! Unseen Sunscreen SPF 50 50ml",
      "brand": "Supergoop!",
      "category": "spf",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Invisible gel SPF50 that also works as a primer.",
      "texture": "gel",
      "cautions": "Gel textures can pill under some products; test with your moisturiser.",
      "size_ml_or_g": 50.0,
      "size_unit": "ml",
      "price_gbp_from": 32.85,
      "price_per_ml_from": 0.657,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/supergoop-unseen-sunscreen-spf-50-50ml/17648874/",
          "price_gbp": 32.85,
          "size": "50ml",
          "price_per_ml": 0.657,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/supergoop-unseen-sunscreen-spf-50-50ml/17648874/",
          "price_gbp": 36.5,
          "size": "50ml",
          "price_per_ml": 0.73,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": 50,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination",
        "normal"
      ],
      "links_tasks": [
        "skin.l1.spf"
      ]
    },
    {
      "id": "sp.ex.to_glycolic7",
      "name": "The Ordinary Glycolic Acid 7% Exfoliating Toner 240ml",
      "brand": "The Ordinary",
      "category": "exfoliant",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "glycolic acid 7%"
      ],
      "why": "AHA toner for texture.",
      "texture": "watery",
      "cautions": "Patch test; not on retinoid nights; SPF daily; stop if stinging persists.",
      "size_ml_or_g": 240.0,
      "size_unit": "ml",
      "price_gbp_from": 10.12,
      "price_per_ml_from": 0.042,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-ordinary-glycolic-acid-7-exfoliating-toner-240ml/11429303/",
          "price_gbp": 10.12,
          "size": "240ml",
          "price_per_ml": 0.042,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-ordinary-glycolic-acid-7-exfoliating-toner-240ml/11429303/",
          "price_gbp": 11.9,
          "size": "240ml",
          "price_per_ml": 0.05,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "glycolic acid",
          "pct": 7
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination",
        "normal"
      ],
      "links_tasks": [
        "skin.l3.acid_weekly"
      ]
    },
    {
      "id": "sp.ex.to_salicylic2",
      "name": "The Ordinary Salicylic Acid 2% Solution 30ml",
      "brand": "The Ordinary",
      "category": "exfoliant",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "salicylic acid 2%"
      ],
      "why": "BHA serum for blemish-prone skin.",
      "texture": "serum",
      "cautions": "Patch test; not on retinoid nights; SPF daily; stop if stinging persists.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 5.19,
      "price_per_ml_from": 0.173,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-ordinary-salicylic-acid-2-solution-30ml/13754943/",
          "price_gbp": 5.19,
          "size": "30ml",
          "price_per_ml": 0.173,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-ordinary-salicylic-acid-2-solution-30ml/13754943/",
          "price_gbp": 6.1,
          "size": "30ml",
          "price_per_ml": 0.203,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "salicylic acid",
          "pct": 2
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination"
      ],
      "links_tasks": [
        "skin.l3.acid_weekly"
      ]
    },
    {
      "id": "sp.ex.inkey_glycolic",
      "name": "The INKEY List Glycolic Acid Toner 100ml",
      "brand": "The INKEY List",
      "category": "exfoliant",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "glycolic acid 10%"
      ],
      "why": "Stronger AHA toner.",
      "texture": "watery",
      "cautions": "Patch test; not on retinoid nights; SPF daily; stop if stinging persists. 10% is stronger; start once a week.",
      "size_ml_or_g": 100.0,
      "size_unit": "ml",
      "price_gbp_from": 14.0,
      "price_per_ml_from": 0.14,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-inkey-list-glycolic-acid-toner-100ml/14272889/",
          "price_gbp": 14.0,
          "size": "100ml",
          "price_per_ml": 0.14,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-inkey-list-glycolic-acid-toner-100ml/14272889/",
          "price_gbp": 14.0,
          "size": "100ml",
          "price_per_ml": 0.14,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "glycolic acid",
          "pct": 10
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination",
        "normal"
      ],
      "links_tasks": [
        "skin.l3.acid_weekly"
      ]
    },
    {
      "id": "sp.ex.alphah_gold",
      "name": "Alpha-H Liquid Gold Exfoliating Treatment with 5% Glycolic Acid 30ml",
      "brand": "Alpha-H",
      "category": "exfoliant",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "glycolic acid 5%"
      ],
      "why": "Leave-on AHA liquid.",
      "texture": "watery",
      "cautions": "Patch test; not on retinoid nights; SPF daily; stop if stinging persists.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 11.24,
      "price_per_ml_from": 0.375,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/alpha-h-liquid-gold-exfoliating-treatment-with-5-glycolic-acid-30ml/12451407/",
          "price_gbp": 11.24,
          "size": "30ml",
          "price_per_ml": 0.375,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/alpha-h-liquid-gold-exfoliating-treatment-with-5-glycolic-acid-30ml/12451407/",
          "price_gbp": 14.99,
          "size": "30ml",
          "price_per_ml": 0.5,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "glycolic acid",
          "pct": 5
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination",
        "normal"
      ],
      "links_tasks": [
        "skin.l3.acid_weekly"
      ]
    },
    {
      "id": "sp.vc.to_23",
      "name": "The Ordinary Vitamin C Suspension 23% + HA Spheres 30ml",
      "brand": "The Ordinary",
      "category": "vitamin_c",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "ascorbic acid (L-ascorbic) 23%",
        "sodium hyaluronate"
      ],
      "why": "High-strength pure vitamin C in a water-free suspension.",
      "texture": "silicone-oil suspension",
      "cautions": "Vitamin C can irritate (stinging, redness): start every other day, patch test. It oxidises with air and light: keep the cap closed, store cool and dark, and stop using if it turns dark orange/brown. SPF still needed. 23% is a high strength; start slowly.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 7.7,
      "price_per_ml_from": 0.257,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-ordinary-vitamin-c-suspension-23-ha-spheres-30ml/11363392/",
          "price_gbp": 7.7,
          "size": "30ml",
          "price_per_ml": 0.257,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-ordinary-vitamin-c-suspension-23-ha-spheres-30ml/11363392/",
          "price_gbp": 7.7,
          "size": "30ml",
          "price_per_ml": 0.257,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "ascorbic acid",
          "pct": 23
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination",
        "normal"
      ],
      "links_tasks": [
        "skin.l3.vitc"
      ]
    },
    {
      "id": "sp.vc.inkey_15",
      "name": "The INKEY List- 15% Vitamin C and EGF Serum 30ml",
      "brand": "The INKEY List",
      "category": "vitamin_c",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "ascorbyl glucoside (vitamin C derivative)"
      ],
      "why": "Vitamin C serum using a derivative (ascorbyl glucoside per INCI) rather than pure ascorbic acid.",
      "texture": "serum",
      "cautions": "Vitamin C can irritate (stinging, redness): start every other day, patch test. It oxidises with air and light: keep the cap closed, store cool and dark, and stop using if it turns dark orange/brown. SPF still needed.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 16.0,
      "price_per_ml_from": 0.533,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-inkey-list-15-vitamin-c-and-egf-serum-30ml/12435690/",
          "price_gbp": 16.0,
          "size": "30ml",
          "price_per_ml": 0.533,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-inkey-list-15-vitamin-c-and-egf-serum-30ml/12435690/",
          "price_gbp": 16.0,
          "size": "30ml",
          "price_per_ml": 0.533,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "vitamin C (as ascorbyl glucoside, per name)",
          "pct": 15
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "normal",
        "dry",
        "combination",
        "oily"
      ],
      "links_tasks": [
        "skin.l3.vitc"
      ]
    },
    {
      "id": "sp.vc.cerave_10",
      "name": "CeraVe Skin Renewing 10% Pure Vitamin C Serum with Ceramides for Brighter & Smoother Skin 30ml",
      "brand": "CeraVe",
      "category": "vitamin_c",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "ascorbic acid 10%",
        "ceramides",
        "panthenol"
      ],
      "why": "Moderate-strength pure vitamin C with barrier ingredients.",
      "texture": "serum",
      "cautions": "Vitamin C can irritate (stinging, redness): start every other day, patch test. It oxidises with air and light: keep the cap closed, store cool and dark, and stop using if it turns dark orange/brown. SPF still needed. Contains denatured alcohol (INCI).",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 30.0,
      "price_per_ml_from": 1.0,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/cerave-skin-renewing-10-pure-vitamin-c-serum-with-ceramides-for-brighter-smoother-skin-30ml/15787495/",
          "price_gbp": 30.0,
          "size": "30ml",
          "price_per_ml": 1.0,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/cerave-skin-renewing-10-pure-vitamin-c-serum-with-ceramides-for-brighter-smoother-skin-30ml/15787495/",
          "price_gbp": 30.0,
          "size": "30ml",
          "price_per_ml": 1.0,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "ascorbic acid",
          "pct": 10
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "normal",
        "dry",
        "combination"
      ],
      "links_tasks": [
        "skin.l3.vitc"
      ]
    },
    {
      "id": "sp.vc.medik8_ctetra",
      "name": "Medik8 Vitamin C Tetra Serum 30ml",
      "brand": "Medik8",
      "category": "vitamin_c",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "tetrahexyldecyl ascorbate (oil-soluble vitamin C)",
        "vitamin E"
      ],
      "why": "Oil-based vitamin C derivative serum.",
      "texture": "light oil",
      "cautions": "Vitamin C can irritate (stinging, redness): start every other day, patch test. It oxidises with air and light: keep the cap closed, store cool and dark, and stop using if it turns dark orange/brown. SPF still needed. Contains grapefruit peel oil and limonene (INCI); not ideal for fragrance-sensitive skin.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 45.0,
      "price_per_ml_from": 1.5,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/medik8-c-tetra-serum-30ml/11795619/",
          "price_gbp": 45.0,
          "size": "30ml",
          "price_per_ml": 1.5,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/medik8-c-tetra-serum-30ml/11795619/",
          "price_gbp": 45.0,
          "size": "30ml",
          "price_per_ml": 1.5,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "normal",
        "dry",
        "combination"
      ],
      "links_tasks": [
        "skin.l3.vitc"
      ]
    },
    {
      "id": "sp.se.to_azelaic10",
      "name": "The Ordinary Azelaic Acid Suspension 10% 30ml",
      "brand": "The Ordinary",
      "category": "serum",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "azelaic acid 10%"
      ],
      "why": "Cream-gel azelaic acid at 10% for uneven tone and redness-prone skin.",
      "texture": "cream-gel",
      "cautions": "Avoid the eye contour; use sun protection by day; patch test; stop if irritation occurs (retailer page safety text).",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 8.88,
      "price_per_ml_from": 0.296,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-ordinary-azelaic-acid-suspension-10-30ml/15236645/",
          "price_gbp": 9.44,
          "size": "30ml",
          "price_per_ml": 0.315,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-ordinary-azelaic-acid-suspension-10-30ml/15236645/",
          "price_gbp": 11.1,
          "size": "30ml",
          "price_per_ml": 0.37,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Amazon UK",
          "url": "https://www.amazon.co.uk/dp/B0BBLZ2YBP",
          "price_gbp": 8.88,
          "size": "30ml",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "availability": "in stock",
          "price_per_ml": 0.296,
          "last_checked": "2026-11-20"
        },
        {
          "retailer": "Boots",
          "url": "https://www.boots.com/the-ordinary-azelaic-acid-suspension-10-10267775",
          "price_gbp": null,
          "size": "30ml",
          "verified": false,
          "price_verified": false,
          "verified_via": "search result only (curl bot challenge)",
          "availability": "unknown",
          "price_per_ml": null,
          "last_checked": "2026-11-20"
        }
      ],
      "actives": [
        {
          "name": "azelaic acid",
          "pct": 10
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": true,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "sensitive",
        "normal",
        "combination",
        "oily",
        "dry"
      ],
      "links_tasks": [
        "skin.l3.barrier",
        "skin.l4.second_active"
      ]
    },
    {
      "id": "sp.se.lrp_cicaplast_b5",
      "name": "La Roche-Posay Cicaplast B5 Face Serum for Dehydrated Skin 30ml",
      "brand": "La Roche-Posay",
      "category": "serum",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "panthenol (vitamin B5)",
        "glycerin",
        "sodium hyaluronate"
      ],
      "why": "Panthenol hydrating/soothing serum, no strong actives.",
      "texture": "gel-serum",
      "cautions": "Contains denatured alcohol (INCI); patch test.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 29.4,
      "price_per_ml_from": 0.98,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/la-roche-posay-cicaplast-b5-face-serum-for-dehydrated-skin-30ml/14239221/",
          "price_gbp": 29.4,
          "size": "30ml",
          "price_per_ml": 0.98,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/la-roche-posay-cicaplast-b5-face-serum-for-dehydrated-skin-30ml/14239221/",
          "price_gbp": 31.5,
          "size": "30ml",
          "price_per_ml": 1.05,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "sensitive",
        "dry",
        "normal",
        "combination"
      ],
      "links_tasks": [
        "skin.l3.barrier"
      ]
    },
    {
      "id": "sp.se.purito_centella",
      "name": "PURITO Wonder Releaf Centella Unscented Serum 60ml",
      "brand": "PURITO",
      "category": "serum",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "centella asiatica extract 49%",
        "niacinamide (% not stated)"
      ],
      "why": "Unscented centella serum for calming and hydration.",
      "texture": "light serum",
      "cautions": "Patch test.",
      "size_ml_or_g": 60.0,
      "size_unit": "ml",
      "price_gbp_from": 20.0,
      "price_per_ml_from": 0.333,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/purito-wonder-releaf-centella-unscented-serum-60ml/13455596/",
          "price_gbp": 20.0,
          "size": "60ml",
          "price_per_ml": 0.333,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "sensitive",
        "dry",
        "normal",
        "combination",
        "oily"
      ],
      "links_tasks": [
        "skin.l3.barrier"
      ]
    },
    {
      "id": "sp.re.inkey_starter",
      "name": "The INKEY List Starter Retinol Serum 30ml",
      "brand": "The INKEY List",
      "category": "retinoid",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "retinol (starter strength, % not stated)"
      ],
      "why": "Entry-level retinol for first-time users.",
      "texture": "serum",
      "cautions": "Night only; start 2–3 nights a week; SPF daily; not in pregnancy; stop 3–4 weeks before waxing; not on the same night as acids.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 13.0,
      "price_per_ml_from": 0.433,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-inkey-list-starter-retinol-serum-30ml/17538813/",
          "price_gbp": 13.0,
          "size": "30ml",
          "price_per_ml": 0.433,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-inkey-list-starter-retinol-serum-30ml/17538813/",
          "price_gbp": 13.0,
          "size": "30ml",
          "price_per_ml": 0.433,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "normal",
        "oily",
        "combination"
      ],
      "links_tasks": [
        "skin.l3.retinoid_start",
        "skin.l4.retinoid_ramp"
      ]
    },
    {
      "id": "sp.re.to_retinal02",
      "name": "The Ordinary Retinal 0.2% Emulsion 15ml",
      "brand": "The Ordinary",
      "category": "retinoid",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "retinal 0.2%"
      ],
      "why": "Potent retinal; page says for experienced retinoid users.",
      "texture": "emulsion",
      "cautions": "Night only; start 2–3 nights a week; SPF daily; not in pregnancy; stop 3–4 weeks before waxing; not on the same night as acids. Not a starter product.",
      "size_ml_or_g": 15.0,
      "size_unit": "ml",
      "price_gbp_from": 12.92,
      "price_per_ml_from": 0.861,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-ordinary-retinal-0.2-emulsion-15ml/15068150/",
          "price_gbp": 12.92,
          "size": "15ml",
          "price_per_ml": 0.861,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-ordinary-retinal-0.2-emulsion-15ml/15068150/",
          "price_gbp": 15.2,
          "size": "15ml",
          "price_per_ml": 1.013,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "retinal",
          "pct": 0.2
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "normal",
        "oily",
        "combination"
      ],
      "links_tasks": [
        "skin.l4.retinoid_ramp"
      ]
    },
    {
      "id": "sp.re.lrp_b3",
      "name": "La Roche-Posay Retinol B3 Anti-wrinkle Anti-Ageing Serum With Retinol And Vitamin B3 Suitable For Sensitive Skin 30ml",
      "brand": "La Roche-Posay",
      "category": "retinoid",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "retinol 0.3%",
        "niacinamide"
      ],
      "why": "Retinol serum marketed for sensitive skin.",
      "texture": "serum",
      "cautions": "Night only; start 2–3 nights a week; SPF daily; not in pregnancy; stop 3–4 weeks before waxing; not on the same night as acids. Contains fragrance (INCI).",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 33.6,
      "price_per_ml_from": 1.12,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/la-roche-posay-retinol-b3-anti-wrinkle-anti-ageing-serum-with-retinol-and-vitamin-b3-suitable-for-sensitive-skin-30ml/12382710/",
          "price_gbp": 33.6,
          "size": "30ml",
          "price_per_ml": 1.12,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/la-roche-posay-retinol-b3-anti-wrinkle-anti-ageing-serum-with-retinol-and-vitamin-b3-suitable-for-sensitive-skin-30ml/12382710/",
          "price_gbp": 36.0,
          "size": "30ml",
          "price_per_ml": 1.2,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "retinol",
          "pct": 0.3
        }
      ],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "normal",
        "combination",
        "oily"
      ],
      "links_tasks": [
        "skin.l3.retinoid_start",
        "skin.l4.retinoid_ramp"
      ]
    },
    {
      "id": "sp.re.medik8_cr3",
      "name": "Medik8 Crystal Retinal 3 Serum 30ml",
      "brand": "Medik8",
      "category": "retinoid",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "retinal 0.03%"
      ],
      "why": "Low-strength stabilised retinal; first step of a strength ladder.",
      "texture": "serum",
      "cautions": "Night only; start 2–3 nights a week; SPF daily; not in pregnancy; stop 3–4 weeks before waxing; not on the same night as acids.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 50.0,
      "price_per_ml_from": 1.667,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/medik8-crystal-retinal-3-serum-30ml/12097972/",
          "price_gbp": 50.0,
          "size": "30ml",
          "price_per_ml": 1.667,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/medik8-crystal-retinal-3-serum-30ml/12097972/",
          "price_gbp": 50.0,
          "size": "30ml",
          "price_per_ml": 1.667,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "retinal",
          "pct": 0.03
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "normal",
        "oily",
        "combination"
      ],
      "links_tasks": [
        "skin.l3.retinoid_start"
      ]
    },
    {
      "id": "sp.se.to_niacinamide",
      "name": "The Ordinary Niacinamide 10% + Zinc 1% Serum 30ml",
      "brand": "The Ordinary",
      "category": "serum",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "niacinamide 10%",
        "zinc 1%"
      ],
      "why": "Niacinamide serum for oil and visible pores.",
      "texture": "serum",
      "cautions": "Can pill under some SPFs; patch test.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 4.0,
      "price_per_ml_from": 0.133,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-ordinary-niacinamide-10-zinc-1-serum-30ml/13187076/",
          "price_gbp": 4.25,
          "size": "30ml",
          "price_per_ml": 0.142,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-ordinary-niacinamide-10-zinc-1-serum-30ml/13187076/",
          "price_gbp": 5.0,
          "size": "30ml",
          "price_per_ml": 0.167,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Amazon UK",
          "url": "https://www.amazon.co.uk/dp/B01MDTVZTZ",
          "price_gbp": 4.0,
          "size": "30ml",
          "verified": true,
          "price_verified": true,
          "verified_via": "WebFetch",
          "availability": "in stock",
          "price_per_ml": 0.133,
          "last_checked": "2026-11-20"
        }
      ],
      "actives": [
        {
          "name": "niacinamide",
          "pct": 10
        },
        {
          "name": "zinc PCA",
          "pct": 1
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination",
        "normal"
      ],
      "links_tasks": [
        "skin.l4.second_active"
      ]
    },
    {
      "id": "sp.se.inkey_niacinamide",
      "name": "The INKEY List Niacinamide Serum 30ml",
      "brand": "The INKEY List",
      "category": "serum",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "niacinamide 10%",
        "hyaluronic acid 1%"
      ],
      "why": "Niacinamide plus hydration.",
      "texture": "serum",
      "cautions": "Patch test.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 12.0,
      "price_per_ml_from": 0.4,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-inkey-list-niacinamide-serum-30ml/14272891/",
          "price_gbp": 12.0,
          "size": "30ml",
          "price_per_ml": 0.4,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-inkey-list-niacinamide-serum-30ml/14272891/",
          "price_gbp": 12.0,
          "size": "30ml",
          "price_per_ml": 0.4,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "niacinamide",
          "pct": 10
        },
        {
          "name": "hyaluronic acid",
          "pct": 1
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination",
        "normal",
        "dry"
      ],
      "links_tasks": [
        "skin.l4.second_active"
      ]
    },
    {
      "id": "sp.se.anua_niacinamide_txa",
      "name": "Anua Niacinamide 10% + TXA 4% Serum 30ml",
      "brand": "Anua",
      "category": "serum",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "niacinamide 10%",
        "tranexamic acid 4%"
      ],
      "why": "Brightening serum for dull skin / dark marks.",
      "texture": "serum",
      "cautions": "Patch test; one new active at a time.",
      "size_ml_or_g": 30.0,
      "size_unit": "ml",
      "price_gbp_from": 20.9,
      "price_per_ml_from": 0.697,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/anua-niacinamide-10-txa-4-serum-30ml/16201620/",
          "price_gbp": 20.9,
          "size": "30ml",
          "price_per_ml": 0.697,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/anua-niacinamide-10-txa-4-serum-30ml/16201620/",
          "price_gbp": 22.0,
          "size": "30ml",
          "price_per_ml": 0.733,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "niacinamide",
          "pct": 10
        },
        {
          "name": "tranexamic acid",
          "pct": 4
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "normal",
        "combination",
        "oily",
        "dry"
      ],
      "links_tasks": [
        "skin.l4.second_active"
      ]
    },
    {
      "id": "sp.ey.to_pdrn",
      "name": "The Ordinary Lacto-PDRN* 4% + B9 Lifting & Tightening Eye Cream 15ml",
      "brand": "The Ordinary",
      "category": "eye",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "Lacto-PDRN 4%",
        "vitamin B9"
      ],
      "why": "Budget eye cream.",
      "texture": "cream",
      "cautions": "Keep out of eyes.",
      "size_ml_or_g": 15.0,
      "size_unit": "ml",
      "price_gbp_from": 8.7,
      "price_per_ml_from": 0.58,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-ordinary-lacto-pdrn-4-b9-lifting-tightening-eye-cream-15ml/17997981/",
          "price_gbp": 8.7,
          "size": "15ml",
          "price_per_ml": 0.58,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-ordinary-lacto-pdrn-4-b9-lifting-tightening-eye-cream-15ml/17997981/",
          "price_gbp": 8.7,
          "size": "15ml",
          "price_per_ml": 0.58,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "Lacto-PDRN",
          "pct": 4
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "oily",
        "combination",
        "sensitive",
        "normal"
      ]
    },
    {
      "id": "sp.ey.clinique_aae",
      "name": "Clinique All About Eyes Eye Cream 15ml",
      "brand": "Clinique",
      "category": "eye",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "caffeine",
        "mulberry root extract"
      ],
      "why": "Light cream-gel eye cream.",
      "texture": "cream-gel",
      "cautions": "Keep out of eyes.",
      "size_ml_or_g": 15.0,
      "size_unit": "ml",
      "price_gbp_from": 35.0,
      "price_per_ml_from": 2.333,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/clinique-all-about-eyes-eye-cream-15ml/11144763/",
          "price_gbp": 35.0,
          "size": "15ml",
          "price_per_ml": 2.333,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "oily",
        "combination",
        "sensitive",
        "normal"
      ]
    },
    {
      "id": "sp.ey.caudalie_pc",
      "name": "Caudalie Premier Cru Anti-Aging Eye Cream for Fine Lines and Wrinkles 15ml",
      "brand": "Caudalie",
      "category": "eye",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "see retailer page"
      ],
      "why": "Eye cream with pearlisers for an instant brightening look.",
      "texture": "cream",
      "cautions": "Keep out of eyes.",
      "size_ml_or_g": 15.0,
      "size_unit": "ml",
      "price_gbp_from": 33.75,
      "price_per_ml_from": 2.25,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/caudalie-premier-cru-the-eye-cream-15ml/13524500/",
          "price_gbp": 33.75,
          "size": "15ml",
          "price_per_ml": 2.25,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/caudalie-premier-cru-the-eye-cream-15ml/13524500/",
          "price_gbp": 45.0,
          "size": "15ml",
          "price_per_ml": 3.0,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "oily",
        "combination",
        "sensitive",
        "normal"
      ]
    },
    {
      "id": "sp.lp.hellosunday",
      "name": "Hello Sunday The One For Your Lips Lip Balm SPF50 15ml",
      "brand": "Hello Sunday",
      "category": "lip",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "SPF50 filters"
      ],
      "why": "Fragrance-free clear lip SPF50.",
      "texture": "balm",
      "cautions": "Reapply after eating/drinking.",
      "size_ml_or_g": 15.0,
      "size_unit": "ml",
      "price_gbp_from": 6.75,
      "price_per_ml_from": 0.45,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/hello-sunday-the-one-for-your-lips-lip-balm-spf50-15ml/13313312/",
          "price_gbp": 6.75,
          "size": "15ml",
          "price_per_ml": 0.45,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": 50,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "oily",
        "combination",
        "sensitive",
        "normal"
      ],
      "item": "skin.lip_spf"
    },
    {
      "id": "sp.lp.bondi_vanilla",
      "name": "Bondi Sands SPF 50+ Lip Balm - Sweet Vanilla 10g",
      "brand": "Bondi Sands",
      "category": "lip",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "SPF50+ filters"
      ],
      "why": "Cheapest SPF50 lip option found.",
      "texture": "balm",
      "cautions": "Flavoured/fragranced (INCI).",
      "size_ml_or_g": 10.0,
      "size_unit": "g",
      "price_gbp_from": 3.74,
      "price_per_ml_from": 0.374,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/bondi-sands-spf-50-lip-balm-sweet-vanilla-10g/12715800/",
          "price_gbp": 3.74,
          "size": "10g",
          "price_per_ml": 0.374,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/bondi-sands-spf-50-lip-balm-sweet-vanilla-10g/12715800/",
          "price_gbp": 4.99,
          "size": "10g",
          "price_per_ml": 0.499,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": 50,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "oily",
        "combination",
        "normal"
      ],
      "item": "skin.lip_spf"
    },
    {
      "id": "sp.lp.ultrasun",
      "name": "Ultrasun Lip Protection SPF50",
      "brand": "Ultrasun",
      "category": "lip",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "SPF50 filters"
      ],
      "why": "Lip SPF50.",
      "texture": "balm",
      "cautions": "Contains fragrance/aroma (INCI).",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 11.0,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/ultrasun-lip-protection-spf50/12461159/",
          "price_gbp": 11.0,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/ultrasun-lip-protection-spf50/12461159/",
          "price_gbp": 11.0,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": 50,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "oily",
        "combination",
        "normal"
      ],
      "item": "skin.lip_spf"
    },
    {
      "id": "sp.lp.aesop",
      "name": "Aesop Protective Lip Balm SPF30 5.5g",
      "brand": "Aesop",
      "category": "lip",
      "tier": "premium",
      "region": "UK",
      "key_ingredients": [
        "jojoba oil",
        "SPF30 filters"
      ],
      "why": "Lip balm with SPF30.",
      "texture": "balm",
      "cautions": "Highest price per g in this category.",
      "size_ml_or_g": 5.5,
      "size_unit": "g",
      "price_gbp_from": 17.0,
      "price_per_ml_from": 3.091,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/aesop-protective-lip-balm-spf30-5.5g/11327960/",
          "price_gbp": 17.0,
          "size": "5.5g",
          "price_per_ml": 3.091,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/aesop-protective-lip-balm-spf30-5.5g/11327960/",
          "price_gbp": 17.0,
          "size": "5.5g",
          "price_per_ml": 3.091,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": 30,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "oily",
        "combination",
        "sensitive",
        "normal"
      ],
      "item": "skin.lip_spf"
    },
    {
      "id": "sp.bd.cerave_lotion",
      "name": "CeraVe Moisturising Lotion with Ceramides for Dry to Very Dry Skin 236ml",
      "brand": "CeraVe",
      "category": "body",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "ceramides",
        "hyaluronic acid"
      ],
      "why": "Light body lotion for dry skin.",
      "texture": "lotion",
      "cautions": "None beyond patch test.",
      "size_ml_or_g": 236.0,
      "size_unit": "ml",
      "price_gbp_from": 12.5,
      "price_per_ml_from": 0.053,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/cerave-moisturising-lotion-with-ceramides-for-dry-to-very-dry-skin-236ml/11798696/",
          "price_gbp": 12.5,
          "size": "236ml",
          "price_per_ml": 0.053,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/cerave-moisturising-lotion-with-ceramides-for-dry-to-very-dry-skin-236ml/11798696/",
          "price_gbp": 12.5,
          "size": "236ml",
          "price_per_ml": 0.053,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": true,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "oily",
        "combination",
        "sensitive",
        "normal"
      ],
      "links_tasks": [
        "skin.l2.body_moist"
      ]
    },
    {
      "id": "sp.bd.eucerin_urea10",
      "name": "Eucerin Urea Repair 10% Lotion 400ml",
      "brand": "Eucerin",
      "category": "body",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "urea 10%"
      ],
      "why": "Urea lotion for rough, dry body skin.",
      "texture": "lotion",
      "cautions": "Urea can sting on broken or freshly shaved skin.",
      "size_ml_or_g": 400.0,
      "size_unit": "ml",
      "price_gbp_from": 13.88,
      "price_per_ml_from": 0.035,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/eucerin-urea-repair-10-lotion-400ml/14759755/",
          "price_gbp": 13.88,
          "size": "400ml",
          "price_per_ml": 0.035,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "urea",
          "pct": 10
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "normal"
      ],
      "links_tasks": [
        "skin.l2.body_moist"
      ]
    },
    {
      "id": "sp.bd.lrp_lipikar",
      "name": "La Roche-Posay LIPIKAR AP+Max Triple-Action Balm for Ultra-Dry to Topic Eczema-Prone Skin 200ml",
      "brand": "La Roche-Posay",
      "category": "body",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "shea butter",
        "niacinamide",
        "glycerin"
      ],
      "why": "Balm for very dry / eczema-prone skin.",
      "texture": "balm",
      "cautions": "Eczema: see a doctor if flares persist.",
      "size_ml_or_g": 200.0,
      "size_unit": "ml",
      "price_gbp_from": 12.25,
      "price_per_ml_from": 0.061,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/la-roche-posay-lipikar-ap-max-triple-action-balm-for-ultra-dry-to-topic-eczema-prone-skin-200ml/17597204/",
          "price_gbp": 12.25,
          "size": "200ml",
          "price_per_ml": 0.061,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "sensitive"
      ],
      "links_tasks": [
        "skin.l2.body_moist"
      ]
    },
    {
      "id": "sp.bd.weleda_skinfood",
      "name": "Weleda Skin Food 75ml",
      "brand": "Weleda",
      "category": "body",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "sunflower and almond oils",
        "lanolin",
        "beeswax"
      ],
      "why": "Thick balm for dry patches (elbows, knees, hands).",
      "texture": "thick cream",
      "cautions": "Contains fragrance and lanolin/beeswax (INCI).",
      "size_ml_or_g": 75.0,
      "size_unit": "ml",
      "price_gbp_from": 11.96,
      "price_per_ml_from": 0.159,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/weleda-skin-food-75ml/10540680/",
          "price_gbp": 11.96,
          "size": "75ml",
          "price_per_ml": 0.159,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/weleda-skin-food-75ml/10540680/",
          "price_gbp": 15.95,
          "size": "75ml",
          "price_per_ml": 0.213,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": false,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry"
      ],
      "links_tasks": [
        "skin.l2.body_moist"
      ]
    },
    {
      "id": "sp.bh.fab_pads",
      "name": "First Aid Beauty Ingrown Hair Pads 28 Ct.",
      "brand": "First Aid Beauty",
      "category": "bodyhair_aftercare",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "glycolic acid",
        "salicylic acid"
      ],
      "why": "Single-use acid pads for post-shave ingrown prevention.",
      "texture": "pads",
      "cautions": "Not on broken skin or right after waxing; patch test.",
      "size_ml_or_g": null,
      "size_unit": null,
      "price_gbp_from": 16.0,
      "price_per_ml_from": null,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/first-aid-beauty-ingrown-hair-pads-28-ct./17716503/",
          "price_gbp": 16.0,
          "size": null,
          "price_per_ml": null,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination",
        "normal",
        "dry"
      ],
      "links_tasks": [
        "bh.l2.exfoliate"
      ]
    },
    {
      "id": "sp.bh.ameliorate_ff",
      "name": "AMELIORATE Transforming Body Lotion Fragrance Free 300ml",
      "brand": "AMELIORATE",
      "category": "bodyhair_aftercare",
      "tier": "mid",
      "region": "UK",
      "key_ingredients": [
        "ammonium lactate (AHA)",
        "sweet almond oil"
      ],
      "why": "Fragrance-free AHA body lotion for bumps and rough texture.",
      "texture": "lotion",
      "cautions": "AHA: SPF on exposed areas; may sting on freshly shaved skin.",
      "size_ml_or_g": 300.0,
      "size_unit": "ml",
      "price_gbp_from": 18.0,
      "price_per_ml_from": 0.06,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/ameliorate-transforming-body-lotion-fragrance-free-300ml/15232460/",
          "price_gbp": 18.0,
          "size": "300ml",
          "price_per_ml": 0.06,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/ameliorate-transforming-body-lotion-fragrance-free-300ml/15232460/",
          "price_gbp": 24.0,
          "size": "300ml",
          "price_per_ml": 0.08,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": null,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "oily",
        "combination",
        "sensitive",
        "normal"
      ],
      "links_tasks": [
        "bh.l1.aftercare",
        "bh.l2.exfoliate"
      ]
    },
    {
      "id": "sp.bh.cerave_sa",
      "name": "CeraVe SA Smoothing Cleanser with Salicylic Acid for Dry, Rough & Bumpy Skin 236ml",
      "brand": "CeraVe",
      "category": "bodyhair_aftercare",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "salicylic acid",
        "ceramides"
      ],
      "why": "Salicylic wash usable on bump-prone body areas.",
      "texture": "gel",
      "cautions": "Patch test; not on broken skin.",
      "size_ml_or_g": 236.0,
      "size_unit": "ml",
      "price_gbp_from": 14.5,
      "price_per_ml_from": 0.061,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/cerave-sa-smoothing-cleanser-with-salicylic-acid-for-dry-rough-bumpy-skin-236ml/12207663/",
          "price_gbp": 14.5,
          "size": "236ml",
          "price_per_ml": 0.061,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/cerave-sa-smoothing-cleanser-with-salicylic-acid-for-dry-rough-bumpy-skin-236ml/12207663/",
          "price_gbp": 14.5,
          "size": "236ml",
          "price_per_ml": 0.061,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": true,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "dry",
        "normal",
        "oily",
        "combination"
      ],
      "links_tasks": [
        "bh.l2.exfoliate"
      ]
    },
    {
      "id": "sp.bh.inkey_bodystick",
      "name": "The INKEY List Glycolic Acid Exfoliating Body Stick 45g",
      "brand": "The INKEY List",
      "category": "bodyhair_aftercare",
      "tier": "budget",
      "region": "UK",
      "key_ingredients": [
        "glycolic acid 7%"
      ],
      "why": "Swipe-on AHA stick for targeted areas.",
      "texture": "stick",
      "cautions": "Not on freshly shaved or waxed skin; SPF on exposed areas.",
      "size_ml_or_g": 45.0,
      "size_unit": "g",
      "price_gbp_from": 15.0,
      "price_per_ml_from": 0.333,
      "offers": [
        {
          "retailer": "LOOKFANTASTIC",
          "url": "https://www.lookfantastic.com/p/the-inkey-list-glycolic-acid-exfoliating-body-stick-45g/15209894/",
          "price_gbp": 15.0,
          "size": "45g",
          "price_per_ml": 0.333,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        },
        {
          "retailer": "Cult Beauty",
          "url": "https://www.cultbeauty.co.uk/p/the-inkey-list-glycolic-acid-exfoliating-body-stick-45g/15209894/",
          "price_gbp": 15.0,
          "size": "45g",
          "price_per_ml": 0.333,
          "last_checked": "2026-11-20",
          "verified": true,
          "price_verified": true,
          "verified_via": "curl HTTP 200 + JSON-LD price"
        }
      ],
      "actives": [
        {
          "name": "glycolic acid",
          "pct": 7
        }
      ],
      "fragrance_free": true,
      "fragrance_free_basis": "INCI on retailer page",
      "spf": null,
      "pa_rating": null,
      "non_comedogenic": null,
      "vegan": true,
      "last_checked": "2026-11-20",
      "skin_types": [
        "oily",
        "combination",
        "normal"
      ],
      "links_tasks": [
        "bh.l2.exfoliate"
      ]
    }
  ]
}
```

## Counts

```json
{
  "block": "table",
  "id": "skincare_products.coverage",
  "per_category": {
    "cleanser": 5,
    "toner": 4,
    "moisturiser": 5,
    "spf": 6,
    "exfoliant": 4,
    "retinoid": 4,
    "vitamin_c": 4,
    "serum": 6,
    "eye": 3,
    "lip": 4,
    "body": 4,
    "bodyhair_aftercare": 4
  },
  "per_category_per_skin_type": {
    "cleanser": {
      "dry": 3,
      "oily": 2,
      "combination": 2,
      "sensitive": 2,
      "normal": 4
    },
    "toner": {
      "dry": 2,
      "oily": 2,
      "combination": 2,
      "sensitive": 2,
      "normal": 4
    },
    "moisturiser": {
      "dry": 2,
      "oily": 2,
      "combination": 4,
      "sensitive": 2,
      "normal": 3
    },
    "spf": {
      "dry": 4,
      "oily": 3,
      "combination": 5,
      "sensitive": 3,
      "normal": 5
    },
    "exfoliant": {
      "dry": 0,
      "oily": 4,
      "combination": 4,
      "sensitive": 0,
      "normal": 3
    },
    "retinoid": {
      "dry": 0,
      "oily": 4,
      "combination": 4,
      "sensitive": 0,
      "normal": 4
    },
    "vitamin_c": {
      "dry": 3,
      "oily": 2,
      "combination": 4,
      "sensitive": 0,
      "normal": 4
    },
    "serum": {
      "dry": 5,
      "oily": 5,
      "combination": 6,
      "sensitive": 3,
      "normal": 6
    },
    "eye": {
      "dry": 3,
      "oily": 3,
      "combination": 3,
      "sensitive": 3,
      "normal": 3
    },
    "lip": {
      "dry": 4,
      "oily": 4,
      "combination": 4,
      "sensitive": 2,
      "normal": 4
    },
    "body": {
      "dry": 4,
      "oily": 1,
      "combination": 1,
      "sensitive": 2,
      "normal": 2
    },
    "bodyhair_aftercare": {
      "dry": 3,
      "oily": 4,
      "combination": 4,
      "sensitive": 1,
      "normal": 4
    }
  }
}
```

## User selection ('the one I use')

```json
{
  "block": "user_selection",
  "spec": {
    "key": "category (or skincare task id for step-specific picks)",
    "value": {
      "product_id": "id from any products block, or null",
      "custom_product": {
        "name": "str",
        "brand": "str",
        "category": "str",
        "notes": "str"
      },
      "since": "date",
      "replace_after_days": "int|null (optional reminder, e.g. 365 for an opened SPF)"
    }
  },
  "example": {
    "cleanser": {
      "product_id": "sp.cl.cerave_hydrating",
      "since": "2026-11-20"
    },
    "spf": {
      "product_id": "sp.spf.lrp_uvmune",
      "since": "2026-11-20",
      "replace_after_days": null
    },
    "retinoid": {
      "custom_product": {
        "name": "Prescription tretinoin",
        "brand": "",
        "category": "retinoid",
        "notes": "from dermatologist"
      }
    }
  },
  "rules": [
    "One selection per category (or per task id if the user wants different AM/PM products).",
    "Daily skincare task shows the selected product name under its title; tasks with no selection show the generic item name.",
    "Selecting a product marks its matching library item (e.g. skin.cleanser_gentle) as available.",
    "A selected product with an active is still gated by the patch-test task before it appears in a routine."
  ]
}
```

Gaps: exfoliant, retinoid and vitamin C have no picks tagged for sensitive skin (deliberate); no product page stated non-comedogenic for most items, so that field is mostly null.

## Sources

- [S1] LOOKFANTASTIC UK product pages, fetched 2026-11-20: https://www.lookfantastic.com/
- [S2] Cult Beauty UK product pages, fetched 2026-11-20: https://www.cultbeauty.co.uk/
- [S3] Amazon UK and Superdrug product pages (WebFetch), Boots URLs from web search results, 2026-11-20: https://www.amazon.co.uk/

```json
{
  "block": "sources",
  "sources": [
    {
      "id": "S1",
      "title": "LOOKFANTASTIC UK product pages, fetched 2026-11-20",
      "url": "https://www.lookfantastic.com/"
    },
    {
      "id": "S2",
      "title": "Cult Beauty UK product pages, fetched 2026-11-20",
      "url": "https://www.cultbeauty.co.uk/"
    },
    {
      "id": "S3",
      "title": "Amazon UK and Superdrug product pages (WebFetch), Boots URLs from web search results, 2026-11-20",
      "url": "https://www.amazon.co.uk/"
    }
  ]
}
```
