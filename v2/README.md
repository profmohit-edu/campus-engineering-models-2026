# Campus Engineering Lab — Version 2 (AY 2026–27)

[Open the Version 2 portfolio](https://profmohit-edu.github.io/campus-engineering-models-2026/v2/)

Ten independent educational demonstration applications, comprising five working models and five functional prototypes. Version 2 uses a separate path and preserves the [original portfolio](https://profmohit-edu.github.io/campus-engineering-models-2026/). The projects use fictional data and local sample files, not actual student or campus records. AI-assisted development. Faculty portfolio: Mohit Tiwari | Assistant Professor, Department of Computer Science and Engineering | Bharati Vidyapeeth’s College of Engineering, New Delhi.

| ID | Version 2 scope | Application | Methods, assumptions, test records |
|---|---|---|---|
| M01 | Variable arrivals, priority queues, staffing and wait-time charts | [Open](M01/index.html) | [README](M01/README.md) |
| M02 | Disaster drills, cost comparison, recovery timelines and strategy recommendations | [Open](M02/index.html) | [README](M02/README.md) |
| M03 | Weekly timetable, room/faculty constraints and energy/cost optimization | [Open](M03/index.html) | [README](M03/README.md) |
| M04 | Seven-day scenario forecasting, leakage, rainfall and conservation recommendations | [Open](M04/index.html) | [README](M04/README.md) |
| M05 | Simulated traffic, modeled delay/jitter, congestion charts, policy comparison | [Open](M05/index.html) | [README](M05/README.md) |
| P01 | Editable schematic map, multiple closures and accessible route alternatives | [Open](P01/index.html) | [README](P01/README.md) |
| P02 | Offline PWA, barcode entry/fallback, history and low-stock dashboard | [Open](P02/index.html) | [README](P02/README.md) |
| P03 | Role-based approval demonstration, retention alerts and locally verifiable hash-chain | [Open](P03/index.html) | [README](P03/README.md) |
| P04 | QR tracking, repair tickets, custody history and lifecycle reports | [Open](P04/index.html) | [README](P04/README.md) |
| P05 | DOCX/PDF document screening, remediation guidance and reports | [Open](P05/index.html) | [README](P05/README.md) |

## Run locally
From the repository root run `python3 -m http.server 8000` and open http://localhost:8000/v2/ in a current browser. A localhost server is preferred to opening file URLs directly because browser storage, service workers, secure-context requirements and relative asset loading can differ. See the project README for project-specific steps.

## Evidence and scope
The portfolio presents the upgrade scope; actual test results, reproducible commands, and limits belong to the per-project documentation and release evidence packet. Automated component tests, browser workflow verification and field validation are distinct activities and must not be confused. These demonstrations do not establish institutional adoption, real campus performance, regulatory compliance, certified accessibility, or production reliability. Do not enter personal or confidential data. Use no live cloud accounts, production systems, actual emergency resources, or personal records.

The original root portfolio remains separately available. Version 2 is not a replacement for archived Version 1 evidence.

## Portfolio navigation checks
Run `node v2/test_portfolio.cjs` from the repository root. The accompanying `portfolio-test-results.json` records the checks for project cards, navigation paths, branding, category filtering, text search and empty/reset states. These are Node mocked-DOM and static checks, not hosted-browser rendering tests and not project component-test counts.
