# Campus engineering models and prototypes • 2026–27

[Open the live demonstration portfolio](https://profmohit-edu.github.io/campus-engineering-models-2026/)

Ten independent browser-based educational engineering demonstrations: five computational models and five functional prototypes. Each has its own tested scenario workflow, source, documentation, and component tests. Synthetic examples only; no actual campus records or operational control.

## Interactive projects

| ID | Category | Live demo | Source & reproduction guide | Automated checks |
|---|---|---|---|---:|
| M01 | Working Model | [Campus Queue Capacity Simulator](https://profmohit-edu.github.io/campus-engineering-models-2026/M01/index.html) | [M01/README.md](M01/README.md) | 6 |
| M02 | Working Model | [Cloud Backup Recovery Reliability Simulator](https://profmohit-edu.github.io/campus-engineering-models-2026/M02/index.html) | [M02/README.md](M02/README.md) | 6 |
| M03 | Working Model | [Energy-Aware Lab Scheduling Model](https://profmohit-edu.github.io/campus-engineering-models-2026/M03/index.html) | [M03/README.md](M03/README.md) | 6 |
| M04 | Working Model | [Campus Water Tank Demand and Conservation Simulator](https://profmohit-edu.github.io/campus-engineering-models-2026/M04/index.html) | [M04/README.md](M04/README.md) | 22 |
| M05 | Working Model | [Broadband Network Fairness and QoS Allocation Model](https://profmohit-edu.github.io/campus-engineering-models-2026/M05/index.html) | [M05/README.md](M05/README.md) | 17 |
| P01 | Prototype | [Accessible Campus Route Planner](https://profmohit-edu.github.io/campus-engineering-models-2026/P01/index.html) | [P01/README.md](P01/README.md) | 6 |
| P02 | Prototype | [Offline Emergency Supply Inventory and Reconciliation](https://profmohit-edu.github.io/campus-engineering-models-2026/P02/index.html) | [P02/README.md](P02/README.md) | 8 |
| P03 | Prototype | [Data Retention and Consent Ledger](https://profmohit-edu.github.io/campus-engineering-models-2026/P03/index.html) | [P03/README.md](P03/README.md) | 8 |
| P04 | Prototype | [CircuTrace - Repair and E-Waste Chain-of-Custody Tracker](https://profmohit-edu.github.io/campus-engineering-models-2026/P04/index.html) | [P04/README.md](P04/README.md) | 6 |
| P05 | Prototype | [DocReady - Accessible Document Readiness Checker](https://profmohit-edu.github.io/campus-engineering-models-2026/P05/index.html) | [P05/README.md](P05/README.md) | 7 |

## Before your demo

- Guide: [Final-Year Project Demo Checklist for CSE Students](https://mymindd.blogspot.com/2026/12/final-year-project-demo-checklist-for.html)
- Tutorials: [TechMindd on YouTube](https://www.youtube.com/channel/UCUYy2H-04Y4FblynNpCrC_w)

## Reproduction
Use the direct live URL. For offline/local use, clone the repository and run `python3 -m http.server 8000` from its root. Open localhost:8000 and select the project. Each project README includes method, test commands, expected outputs, constraints and step-by-step functional scenarios.

## Quality evidence
92 deterministic component checks passed. The separate hosted browser walkthroughs exercise baseline, changed-input, edge-case and state-transition behaviors. Initial hosted audit identified a stale-output display on invalid M04/M05 input; this release hides results until valid recalculation. The two numerical algorithms and their component tests were not changed. Browser-run deployment evidence lives in the project proof package.

## Data and attribution
AI-assisted software development prepared for Prof. Mohit Tiwari. All examples are fictional; entering real personal or institutional records is inappropriate. Institutional acceptance and actual faculty contributions require independent confirmation.
