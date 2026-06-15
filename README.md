# Normies Atlas

### A Live Genome Index for the Normies Collection

![Network](https://img.shields.io/badge/Data-Live_On--Chain-7CFF6B?style=flat-square&labelColor=0A1410)
![API](https://img.shields.io/badge/Source-api.normies.art-7CFF6B?style=flat-square&labelColor=0A1410)
![Stack](https://img.shields.io/badge/Stack-Next.js_%2B_TypeScript-7CFF6B?style=flat-square&labelColor=0A1410)
![Status](https://img.shields.io/badge/Status-Live-7CFF6B?style=flat-square&labelColor=0A1410)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square&labelColor=0A1410)

> **Every Normie has a genome. This is the index that reads it.**

10,000 Normies exist on-chain as 40x40 bitmaps with eight encoded trait genes. On their own, those traits are just labels — "Crazy Hair" means nothing until you know how many of the other 9,999 specimens have it too.

Normies Atlas turns the raw API into a population-level instrument: every specimen gets a full genome record, a rarity score computed against a live sample, a list of its closest genetic relatives, and a place in the taxonomy of the entire collection.

Not a viewer. A census.

---

## Live Deployment

| Resource | Link |
|---|---|
| **Live App** | https://normies-atlas.vercel.app |
| **GitHub** | https://github.com/0xkinno/Normies-Atlas |
| **Data Source** | https://api.normies.art |
| **Hackathon** | Normies Hackathon — Submission deadline June 15 |

---

## The Problem

The Normies API is generous — pixels, traits, metadata, ownership, burn history, all free, all on-chain. But a raw trait lookup answers the wrong question.

**1. No context.** `/normie/42/traits` returns `"Hair Style": "Crazy Hair"`. Is that common or rare? The endpoint doesn't say, and can't — rarity is a population property, not a per-token one.

**2. No relationships.** Every specimen exists in isolation. There's no way to ask "which other Normies look like this one" without manually comparing eight trait fields across thousands of tokens.

**3. No taxonomy.** Eight trait genes, dozens of possible values each — but no way to browse the *shape* of the collection itself. What does the full distribution of "Accessory" actually look like?

Normies Atlas is built to answer exactly these three questions, live, from the real API.

---

## The Solution

```
+--------------------------------------------------------------------------------+
|                          NORMIES ATLAS PIPELINE                                 |
+------------+------------+------------+------------+--------------------------+
|  FETCH     |  SAMPLE    |  SCORE     |  COMPARE   |  PRESENT                 |
+------------+------------+------------+------------+--------------------------+
| Live pixel | Spread of  | Per-trait  | Genome     | Specimen card,           |
| + trait    | specimens  | frequency  | overlap    | explorer, siblings,      |
| data from  | pulled     | % per      | scored     | rarity index — all       |
| api.normies| across the | genus,     | across 8   | reading the same         |
| .art       | full range | cached     | axes       | shared sample            |
+------------+------------+------------+------------+--------------------------+
```

The core idea is the **shared rarity sample**. Rather than each page computing its own snapshot, one population sample is built once, cached, and reused everywhere — the percentage you see on a specimen card is the same percentage you'd find in the Explorer or the Rarity Index. No page disagrees with another.

---

## Architecture

```mermaid
flowchart TD
    API["api.normies.art\n/normie/:id/traits\n/normie/:id/pixels\n/normie/:id/image.svg\n/normie/:id/metadata\n/holders/:address"] --> LIB

    subgraph LIB["lib/ — Data Layer"]
        NORMIES["normies.ts\nTyped API client\nEndpoint wrappers"]
        RARITY["rarity.ts\nSample builder\nFrequency tables\nGenome similarity scoring"]
        NORMIES --> RARITY
    end

    RARITY -->|"shared cached sample"| PAGES

    subgraph PAGES["app/ — Routes"]
        HOME["/  — Home\nSearch by ID or wallet\nFeatured specimen"]
        SPEC["/specimen/[id]\nFull genome record\n8 traits + rarity + score"]
        EXP["/explorer\nGenus browser\nValue distributions per trait"]
        SIB["/siblings\nGenome similarity\nClosest relatives by shared traits"]
        RAR["/rarity\nPopulation-wide rarity index\nLegendary -> Common tiers"]
        WAL["/wallet/[address]\nHolder lookup\nAll specimens owned"]
    end

    subgraph COMPONENTS["components/ — Shared UI"]
        PC["PixelCanvas.tsx\n40x40 bitmap renderer"]
        SC["SpecimenCard.tsx\nGenome summary card"]
        TB["TraitBadge.tsx\nTrait + rarity tag"]
        RB["RarityBar.tsx\nDistribution bar"]
        SH["SiteHeader.tsx\nNavigation"]
    end

    PAGES --> COMPONENTS
```

---

## Pages

| Route | Name | What it does |
|---|---|---|
| `/` | **Home** | Search any specimen by token ID, or any holder by wallet address |
| `/specimen/[id]` | **Genome Record** | Full record for one specimen — pixel render, all 8 traits with live rarity %, composite rarity score, SVG/PNG export |
| `/explorer` | **Genus Browser** | Pick a trait genus, see every observed value ranked by rarity, drill into matching specimens |
| `/siblings` | **Relative Finder** | Enter a specimen ID, get back the specimens sharing the most trait values — ranked by genome overlap |
| `/rarity` | **Rarity Index** | Full population distribution across all 8 genera, tiered Legendary -> Common |
| `/wallet/[address]` | **Holder Lookup** | Every specimen owned by a given wallet, with genome summaries |

---

## The Eight Genes

| # | Genus | Role |
|---|---|---|
| 1 | Type | Base form — Human, Cat, Alien, Agent |
| 2 | Gender | Recorded presentation |
| 3 | Age | Young, Middle-Aged, Old |
| 4 | Hair Style | Largest genus — most varied trait |
| 5 | Facial Feature | Beards, marks, facial detail |
| 6 | Eyes | Eyewear and eye treatment |
| 7 | Expression | Recorded mood |
| 8 | Accessory | Worn or held objects — often the rarest finds |

Every genome record shows all 8, each tagged with its live frequency percentage and rarity tier.

---

## How Rarity Actually Works

This is the part that ties every page together.

1. **Sample** — a spread of specimen IDs across the full 0-9999 range is fetched live from `/normie/:id/traits`. Results are cached client-side.
2. **Count** — for each of the 8 genera, every observed value is tallied into a frequency table: value -> count -> percentage of sample.
3. **Score** — a specimen's composite rarity is the average of its 8 individual trait percentages, inverted so rarer traits push the score up.
4. **Compare** — the Relative Finder runs the same sample through a genome-overlap check: how many of the 8 traits does Specimen A share with Specimen B, for every B in the sample.

The Explorer, the Specimen page, the Rarity Index, and the Relative Finder are four views of **one sample** — not four separate computations. This is deliberate: consistency across pages is the whole point.

This is a live estimate from a sample, not a canonical per-trait count across all 10,000 tokens, and the app doesn't claim otherwise.

---

## API Surface Used

| Endpoint | Used for |
|---|---|
| `GET /normie/:id/traits` | The 8 trait values — basis for every genome record and the rarity sample |
| `GET /normie/:id/pixels` | 40x40 bitmap, rendered live via `PixelCanvas.tsx` |
| `GET /normie/:id/image.svg`, `/image.png` | Export buttons on the genome record |
| `GET /normie/:id/metadata` | Level, Action Points, Canvas customization status |
| `GET /holders/:address` | Wallet lookup — every specimen owned |

All endpoints are public, free, no API key — every page is a live read.

---

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind — warm paper/ink field-guide palette, deliberately not dark |
| Rendering | Bitmaps drawn as crisp SVG `<rect>` runs via `PixelCanvas.tsx`, not `<img>` |
| Data | `lib/normies.ts` (typed API client) + `lib/rarity.ts` (sampling, scoring, genome comparison) |

---

## Project Structure

```
normies-atlas/
├── app/
│   ├── explorer/
│   │   └── page.tsx              Genus browser — value distributions
│   ├── rarity/
│   │   └── page.tsx              Rarity index — full population tiers
│   ├── siblings/
│   │   └── page.tsx              Relative finder — genome overlap ranking
│   ├── specimen/[id]/
│   │   ├── page.tsx               Genome record route
│   │   └── SpecimenView.tsx       Full record UI
│   ├── wallet/[address]/
│   │   └── page.tsx               Holder lookup
│   ├── layout.tsx
│   ├── page.tsx                   Home — search entry point
│   └── globals.css
│
├── components/
│   ├── PixelCanvas.tsx            40x40 bitmap renderer
│   ├── SpecimenCard.tsx           Genome summary card
│   ├── TraitBadge.tsx             Trait + rarity tag
│   ├── RarityBar.tsx              Distribution bar
│   └── SiteHeader.tsx             Navigation
│
├── lib/
│   ├── normies.ts                 Typed API client
│   └── rarity.ts                  Sampling, frequency tables, genome scoring
│
└── README.md
```

---

## Running Locally

```bash
git clone https://github.com/0xkinno/Normies-Atlas
cd Normies-Atlas
npm install
npm run dev
```

Open `http://localhost:3000`. No environment variables or API keys required — every page talks to `api.normies.art` directly from the client.

---

## Notes for Judges

- Rarity is **live and sampled**, not a precomputed `rarity.json` shipped with the build.
- The Specimen, Explorer, Rarity, and Siblings pages all read from **one shared sample** — check a trait's percentage on the Specimen page, then confirm it on the Rarity Index. They match.
- Wallet lookup at `/wallet/[address]` works with zero connection or signature — paste any address, see every specimen it holds.
- Built end-to-end against the live Normies API for the Normies Hackathon, Submission Vol. I — On-Chain Faces.

---

*Built for builders, by a builder. Normies built for builders — Normies Atlas reads them.*