> Product case study. See [ARCHITECTURE.md](ARCHITECTURE.md) for current PSA data rules and vertical slice structure.

# Why does Baguio keep running out of ube?

**Baguio's ube jam industry faces recurring shortages because local harvests are tiny, seasonal, and hard to coordinate across highland farms.** TANIM gives Luzon growers and cooperatives a shared view of planting plans and official PSA history before anyone buys seed.

## The supply blind spot behind the shortage

At the 2026 UPLB NextGen Agri Hackathon, the Philippine agri-food briefing asked teams to tackle weak links in the food supply chain. Team QCUltivators focused on the gap between choosing a crop and delivering the harvest.

Baguio's ube economy illustrates the problem clearly. The Cordillera Administrative Region (CAR) produces only about **1.7%** of the Philippines' recorded ube output, even though demand for Baguio ube jam stays strong all year. When El Niño and scarce planting materials cut into Cordillera vines in 2019, Good Shepherd Convent ran out of purple ube for more than a month and temporarily sold white yam jam instead. By 2026, recurring sellouts still required two-jar purchase limits while resellers charged far above retail.

Bundled PSA OpenSTAT records confirm the seasonal gap: Benguet recorded **0.00 metric tons** of ube in Q3 (July–September) across 2023–2025, while CAR's quarterly mean farmgate price jumped **87%** from **₱45.00/kg** in Q3 2025 to **₱83.99/kg** in Q3 2026. Without shared visibility into neighboring planting plans, too few farms plant for off-season gaps while too many pile into whatever crop paid well last month.

## The decision on screen

The planting simulator asks how a proposed field adds to registered local hectares for one crop, municipality, and harvest quarter, and places that draft beside official PSA production, area, and farmgate price history.

<p align="center">
  <img src="assets/simulator.png" width="760" alt="The simulator opens with an 8-hectare purple yam draft in La Trinidad, Benguet alongside PSA Benguet history and alternative crops.">
</p>

Opening the **La Trinidad ube example** lets a grower test an 8-hectare purple yam plan in Benguet immediately, check recent PSA Benguet production (`54.04 t` in Q4 2025) and farmgate prices (`₱65.98/kg`), and compare alternative highland crops such as carrot, cabbage, and lettuce for the same quarter.

## Two people share one local record

A **smallholder** can switch to Tagalog on a phone, search any Luzon municipality, enter a field area from `0.1` to `50.0` hectares in tenths, and compare crops without losing their selected area or harvest window.

A **cooperative coordinator** can review member totals by municipality, crop, and quarter in the Cooperative Ledger, reopen any group directly in the simulator, and remove outdated plans.

Where official PSA records are missing — such as NCR on the regional map — TANIM labels the gap as **No data** instead of disguising an unknown as low risk.

<p align="center">
  <img src="assets/mobile.png" width="280" alt="Mobile layout stacking area controls above the PSA history and crop comparisons.">
</p>

## Who could support a pilot?

A farmers' cooperative, municipal agriculture office, or Department of Agriculture extension unit could run TANIM at pre-planting meetings so growers compare plans before buying seed and inputs. This remains a pilot proposal; no institution has committed to a field rollout yet.

The first pilot metric would track how many participating growers reviewed shared totals **before purchasing seed**, and whether coordinators kept local entries current through harvest.

## What the local build proves

- The backend risk engine uses Python `Decimal` arithmetic so threshold classifications stay exact before display rounding.
- SQLite stores areas as integer tenths of a hectare, keeping repeated additions consistent.
- Automated backend tests, frontend unit tests, and Playwright accessibility checks verify the calculations, plan CRUD flows, and WCAG 2.2 AA compliance across nine screen sizes.
- Field adoption and farmer income outcomes still require a live cooperative pilot to measure.
