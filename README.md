<p align="center">
  <img src="frontend/public/sprout.svg" width="72" alt="TANIM sprout logo">
</p>

<h1 align="center">TANIM</h1>

<p align="center">
  <strong>Timely Agricultural Network for Informed Market</strong><br>
  An offline-first crop-planning tool helping Luzon farmers and cooperatives spot supply gaps and seasonal price swings before buying seed.
</p>

<p align="center">
  <a href="https://miraflowwer.github.io/tanim/">
    <img alt="Try Live Demo" src="https://img.shields.io/badge/Live_Demo-Try_it_Now-16a34a?style=for-the-badge&amp;labelColor=0f172a&amp;logo=githubpages&amp;logoColor=white">
  </a>
</p>

<p align="center">
  <a href="#recognition">
    <img alt="2026 UPLB NextGen Agri Hackathon Top 10 Finalist" src="https://img.shields.io/badge/UPLB_NextGen_Agri_2026-Top_10_Finalist-ffce64?labelColor=103e32">
  </a>
  <a href="https://openstat.psa.gov.ph/">
    <img alt="Data from PSA OpenSTAT" src="https://img.shields.io/badge/Data-PSA_OpenSTAT-14634e">
  </a>
  <a href="docs/DESIGN.md#planning-in-tagalog">
    <img alt="English and Tagalog" src="https://img.shields.io/badge/Language-EN_%C2%B7_TL-14634e">
  </a>
</p>

<p align="center">
  <a href="https://react.dev/">
    <img alt="React" src="https://img.shields.io/badge/React-15536A?style=for-the-badge&logo=react&logoColor=white">
  </a>
  <a href="https://www.typescriptlang.org/">
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-245E9D?style=for-the-badge&logo=typescript&logoColor=white">
  </a>
  <a href="https://vite.dev/">
    <img alt="Vite" src="https://img.shields.io/badge/Vite-6342B5?style=for-the-badge&logo=vite&logoColor=white">
  </a>
  <a href="https://www.python.org/">
    <img alt="Python" src="https://img.shields.io/badge/Python-345F85?style=for-the-badge&logo=python&logoColor=white">
  </a>
  <a href="https://fastapi.tiangolo.com/">
    <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-007769?style=for-the-badge&logo=fastapi&logoColor=white">
  </a>
  <a href="https://www.sqlite.org/">
    <img alt="SQLite" src="https://img.shields.io/badge/SQLite-17496A?style=for-the-badge&logo=sqlite&logoColor=white">
  </a>
</p>

<p align="center">
  <a href="#acknowledgments">Acknowledgments</a> ·
  <a href="#recognition">Recognition</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#why-ube-the-problem-tanim-solves">About TANIM</a> ·
  <a href="#credits">Credits &amp; FAQ</a>
</p>

---

## Acknowledgments

<p align="center">
  We thank the <strong>Junior Philippine Computer Society – Quezon City University Chapter (JPCS-QCU)</strong> and the <strong>College of Computer Studies – Quezon City University (QCU-CCS)</strong> for supporting Team QCUltivators throughout the 2026 UPLB NextGen Agri Hackathon.
</p>

<table align="center">
  <tr>
    <td align="center" width="260">
      <img src="docs/assets/jpcs-qcu-logo.jpg" width="130" alt="Junior Philippine Computer Society – Quezon City University Chapter logo"><br>
      <sub><strong>Junior Philippine Computer Society</strong><br>Quezon City University Chapter</sub>
    </td>
    <td align="center" width="260">
      <img src="docs/assets/qcu-ccs-logo.jpg" width="130" alt="College of Computer Studies – Quezon City University logo"><br>
      <sub><strong>College of Computer Studies</strong><br>Quezon City University</sub>
    </td>
  </tr>
</table>

---

## Recognition

<p align="center">
  <img src="docs/assets/uplb-certificate.jpg" width="440" alt="Certificate of Recognition naming Team QCUltivators as a Top 10 Finalist at the 2026 UPLB NextGen Agri Hackathon (signatures blurred).">
</p>
<p align="center">
  <em>Certificate of Recognition: Top 10 Finalist, 2026 UPLB NextGen Agri Hackathon (signatures blurred for privacy).</em>
</p>

<br>

<p align="center">
  <img src="docs/assets/team-qcultivators-stage.jpg" width="680" alt="Team QCUltivators on stage at the 2026 UPLB NextGen Agri Hackathon in Los Baños, Laguna.">
</p>
<p align="center">
  <em>Team QCUltivators on stage representing Quezon City University at the 2026 UPLB NextGen Agri Hackathon.</em>
</p>

---

## Run Locally

You can also open the live zero-setup web version on GitHub Pages at [https://miraflowwer.github.io/tanim/](https://miraflowwer.github.io/tanim/) without installing anything locally.

TANIM runs on your machine with an auto-seeded SQLite database and requires no `.env` file or external API keys. You need **Node.js 20+**, **pnpm 9+**, and **Python 3.11+** with `pip` and `venv`.

If Node.js 20+ is installed without pnpm, run `corepack enable` (or `npm install -g pnpm` if Corepack is unavailable).

1. Clone the repository and enter the project folder.

   ```sh
   git clone https://github.com/miraflowwer/tanim.git
   cd tanim
   ```

2. Start both the FastAPI backend and Vite frontend with one command.

   ```sh
   pnpm dev
   ```

   The first run creates `.venv`, installs Python and frontend packages, seeds the local SQLite database with the bundled PSA OpenSTAT snapshot, and starts FastAPI on port `8000` and Vite on port `5173`. Later launches reuse everything already installed.

   You can also start the stack directly with `bash scripts/dev.sh` (macOS/Linux) or `.\scripts\dev.ps1` (Windows PowerShell).

3. Open [http://127.0.0.1:5173](http://127.0.0.1:5173) in your browser. Press `Ctrl+C` to stop both services.

<table align="center">
  <thead>
    <tr>
      <th align="left">Command</th>
      <th align="left">What it does</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>pnpm dev</code></td>
      <td>Starts FastAPI on port <code>8000</code> and Vite on port <code>5173</code> together.</td>
    </tr>
    <tr>
      <td><code>pnpm dev:frontend</code></td>
      <td>Starts only the Vite frontend on port <code>5173</code>.</td>
    </tr>
    <tr>
      <td><code>pnpm build</code></td>
      <td>Type-checks the frontend and builds production assets.</td>
    </tr>
    <tr>
      <td><code>pnpm lint:frontend</code></td>
      <td>Runs TypeScript type-checking across the frontend.</td>
    </tr>
    <tr>
      <td><code>pnpm --dir frontend test</code></td>
      <td>Runs unit tests for draft state and response schemas.</td>
    </tr>
    <tr>
      <td><code>pnpm --dir frontend e2e</code></td>
      <td>Runs Playwright accessibility and responsive layout checks.</td>
    </tr>
  </tbody>
</table>
<p align="center">
  <em>Available development, build, and verification commands from the repository root.</em>
</p>

If port `5173` or `8000` is busy, stop the earlier session and run `pnpm dev` again. On macOS or Linux, the launcher automatically checks `python3.12`, `python3.11`, `python3.13`, and `python3.14` when your default `python3` is older than 3.11.

---

## Why Ube? The Problem TANIM Solves

**Growers and cooperatives in Luzon often plan crops in the dark, leading to severe shortages in high-demand crops like ube and sudden gluts in others.**

TANIM grew out of the recurring **ube (purple yam) shortage in Baguio and across the Philippines**. Baguio's ube jam industry, anchored by Good Shepherd Convent's Mountain Maid, drives year-round demand, yet the **Cordillera Administrative Region (CAR) produces only about 1.7% of the country's recorded ube output**. In 2019, El Niño and limited planting materials left Good Shepherd completely out of purple ube for over a month, forcing a temporary switch to white yam. By 2026, recurring sellouts still led to two-jar purchase limits and reseller markups far above retail.

Official **Philippine Statistics Authority (PSA) OpenSTAT** data bundled inside TANIM shows how sharply seasonal scarcity hits farmgate prices in CAR during the July–September (Q3) off-season:

<table align="center">
  <thead>
    <tr>
      <th align="left">CAR Ube Farmgate Price (₱/kg)</th>
      <th align="right">July</th>
      <th align="right">August</th>
      <th align="right">September</th>
      <th align="right">Q3 Mean</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>2025</td>
      <td align="right">50.00</td>
      <td align="right">45.00</td>
      <td align="right">40.00</td>
      <td align="right"><strong>45.00</strong></td>
    </tr>
    <tr>
      <td>2026</td>
      <td align="right">92.34</td>
      <td align="right">105.37</td>
      <td align="right">54.25</td>
      <td align="right"><strong>83.99</strong></td>
    </tr>
  </tbody>
</table>
<p align="center">
  <em>Source: PSA OpenSTAT tables <code>0032M4AFN02</code> (farmgate prices), <code>0082E4EVCP3</code> (production), and <code>0112E4EAHM3</code> (area), stored in <a href="data/snapshots/observations.jsonl">data/snapshots/observations.jsonl</a>.</em>
</p>

In Q3 2025, CAR harvested only **5.10 metric tons** across **3.09 hectares**, while Benguet recorded **0.00 metric tons** in Q3 across 2023–2025. Between Q3 2025 and Q3 2026, CAR's quarterly mean ube farmgate price jumped **87%**.

TANIM addresses this visibility gap before growers buy seed. A farmer or cooperative coordinator can compare historical PSA production, area, and farmgate prices side-by-side with locally registered hectares for the same municipality, crop, and harvest quarter.

### Product Walkthrough

#### 1. Planting Simulator (La Trinidad, Benguet Ube Example)

Open the **La Trinidad ube example** from the welcome screen to inspect an 8-hectare purple yam draft in Benguet, compare it against alternative crops for the same harvest quarter, and register the plan locally when ready.

<p align="center">
  <a href="docs/assets/simulator.png">
    <img src="docs/assets/simulator.png" width="760" alt="TANIM planting simulator showing an 8-hectare purple yam plan in La Trinidad, Benguet with PSA Benguet production, area, and farmgate price history.">
  </a>
</p>
<p align="center">
  <em>Planting simulator comparing an 8-hectare purple yam draft in La Trinidad, Benguet against PSA history and alternative highland crops.</em>
</p>

#### 2. Luzon Regional Supply Map

Compare official PSA quarterly totals and local cooperative hectares across all eight Luzon regions in a single view, with a keyboard-accessible region list alongside the map and explicit "No data" labels where PSA does not report coverage (such as NCR).

<p align="center">
  <a href="docs/assets/supply-map.png">
    <img src="docs/assets/supply-map.png" width="760" alt="TANIM Luzon supply map comparing purple yam production and farmgate prices across Luzon regions.">
  </a>
</p>
<p align="center">
  <em>Luzon supply map comparing purple yam history across regions for a shared harvest quarter.</em>
</p>

#### 3. 90-Crop Library

Browse 90 Luzon crops with English, Tagalog, and scientific names plus custom SVG botanical icons. Eleven crops, including **Purple yam (Ube)**, link directly to bundled PSA OpenSTAT production, area, and farmgate price series.

<p align="center">
  <a href="docs/assets/crop-library.png">
    <img src="docs/assets/crop-library.png" width="760" alt="TANIM crop library displaying 90 Luzon crops with botanical illustrations and PSA data indicators.">
  </a>
</p>
<p align="center">
  <em>Bilingual 90-crop catalog highlighting the 11 crops with bundled PSA OpenSTAT coverage.</em>
</p>

#### 4. Cooperative Ledger

Coordinators can track registered member hectares by municipality, crop, and quarter, reopen any group directly in the simulator, or remove outdated plans with instant total recalculation.

<p align="center">
  <a href="docs/assets/cooperative.png">
    <img src="docs/assets/cooperative.png" width="760" alt="TANIM cooperative ledger summarizing registered local hectares by municipality, crop, and harvest quarter.">
  </a>
</p>
<p align="center">
  <em>Cooperative ledger aggregating registered local planting plans for coordinator review.</em>
</p>

See the full gallery, including the **Tagalog interface** and **mobile layout**, in [docs/DESIGN.md](docs/DESIGN.md).

### Engineering Highlights

- **Vertical Slice Architecture**: Both the FastAPI backend (`backend/features/`) and React frontend (`frontend/src/features/`) are grouped by domain feature (`planting`, `supply`, `crops`, `cooperative`) rather than horizontal technical layers, keeping routes, UI components, styles, and domain logic cohesive.
- **Offline-First & Checksum-Verified Data**: Once installed, TANIM runs completely offline. Bundled PSA OpenSTAT snapshots are verified via SHA-256 checksum on startup and loaded into SQLite inside a transaction.
- **Exact Arithmetic & Input Guards**: Planting areas are validated in tenths of a hectare (`0.1` to `50.0 ha`), stored as integers in SQLite, and evaluated using Python `Decimal` arithmetic in the risk engine to avoid floating-point drift.
- **Bilingual & Accessible UI**: Full English and Tagalog support tested automatically with Playwright and axe-core against WCAG 2.2 AA across nine viewports (`320px` to `1920px`), checking zero horizontal overflow and `44px` minimum touch targets.

### Repository Structure

<table align="center">
  <thead>
    <tr>
      <th align="left">Path</th>
      <th align="left">Responsibility</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><a href="backend/main.py"><code>backend/main.py</code></a></td>
      <td>FastAPI composition, caching middleware, health/dataset routes, and slice router wiring.</td>
    </tr>
    <tr>
      <td><a href="backend/features/planting/"><code>backend/features/planting/</code></a></td>
      <td>Planting plan analysis, CRUD endpoints, and decimal-precision risk engine.</td>
    </tr>
    <tr>
      <td><a href="backend/features/supply/"><code>backend/features/supply/</code></a></td>
      <td>Regional Luzon supply map endpoints, GeoJSON delivery, and geography search.</td>
    </tr>
    <tr>
      <td><a href="backend/features/crops/"><code>backend/features/crops/</code></a></td>
      <td>90-crop catalog and crop-specific PSA seasonal history endpoints.</td>
    </tr>
    <tr>
      <td><a href="backend/features/cooperative/"><code>backend/features/cooperative/</code></a></td>
      <td>Cooperative-level aggregation and plan summary endpoints.</td>
    </tr>
    <tr>
      <td><a href="backend/shared/"><code>backend/shared/</code></a></td>
      <td>SQLite connection/migrations, PSA snapshot seeding, seasonal stats, and shared validation.</td>
    </tr>
    <tr>
      <td><a href="frontend/src/features/"><code>frontend/src/features/</code></a></td>
      <td>Matching React slices (<code>planting</code>, <code>supply</code>, <code>crops</code>, <code>cooperative</code>) with co-located CSS.</td>
    </tr>
    <tr>
      <td><a href="frontend/src/shared/"><code>frontend/src/shared/</code></a></td>
      <td>Shared API client, runtime JSON schemas, shell navigation, and seasonal chart components.</td>
    </tr>
    <tr>
      <td><a href="data/"><code>data/</code></a></td>
      <td>Crop/geography registries, simplified Luzon GeoJSON, and checksum-verified PSA snapshots.</td>
    </tr>
    <tr>
      <td><a href="docs/"><code>docs/</code></a></td>
      <td><a href="docs/CASE_STUDY.md">Case study</a>, <a href="docs/ARCHITECTURE.md">Architecture &amp; data guide</a>, and <a href="docs/DESIGN.md">Screenshot gallery</a>.</td>
    </tr>
  </tbody>
</table>
<p align="center">
  <em>Vertical slice layout across the FastAPI backend, React frontend, bundled PSA data, and documentation.</em>
</p>

---

## Credits

**Team QCUltivators** built TANIM at **Quezon City University** and represented the university at the **2026 UPLB NextGen Agri Hackathon**, finishing as a **Top 10 Finalist**.

<table align="center">
  <thead>
    <tr>
      <th align="left">Contributor</th>
      <th align="left">Role</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><a href="https://github.com/miraflowwer">Gabriel Ardee R. Laraño</a></td>
      <td>Main full-stack developer</td>
    </tr>
    <tr>
      <td><a href="https://github.com/jemuelvi">Jemuel A. Villaret</a></td>
      <td>Supporting backend developer</td>
    </tr>
    <tr>
      <td><a href="https://github.com/silentshiro-g1thub">Kennz Christian M. Balite</a></td>
      <td>Supporting frontend developer</td>
    </tr>
  </tbody>
</table>
<p align="center">
  <em>Team QCUltivators, Top 10 Finalist at the 2026 UPLB NextGen Agri Hackathon.</em>
</p>

## FAQ

**Why is TANIM centered on ube instead of just tomatoes or lowland vegetables?**  
Baguio and the broader Philippines face recurring ube shortages (Cordillera grows less than 2% of recorded national output despite intense processor demand) while growers lack seasonal visibility into what neighboring farms are planting. Ube shows why planting coordination matters for both shortages and gluts.

**Does TANIM require an internet connection after setup?**  
No. All registries, Luzon map geometry, and PSA OpenSTAT snapshots are bundled locally and loaded into SQLite. Plans you register stay on your computer.

**Does TANIM predict future crop prices?**  
No. TANIM reports historical PSA OpenSTAT quarterly production, planted area, and monthly farmgate prices alongside locally registered hectares. Historical prices cannot guarantee what buyers will pay next harvest.

**Why do some crops show a dash instead of PSA numbers?**  
Eleven of the 90 registered crops currently map to official PSA OpenSTAT series (including purple yam, tomato, cabbage, carrot, onion, garlic, eggplant, okra, squash, cucumber, and lettuce). You can still plan and register hectares for any of the 90 crops even when PSA data is unavailable.

**How do I refresh the PSA OpenSTAT dataset?**  
Run `python scripts/refresh_data.py` from the repository root with Python 3.11+ and `curl`, then review the updated `data/snapshots/manifest.json` and run `pytest`. Full review steps are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#review-a-refresh).
