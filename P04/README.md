# CircuTrace — Repair & E-Waste Chain-of-Custody Tracker
**Category:** Prototype | AY 2026–27 | Version 1.0

## Problem and functional workflow
Laboratory and office assets may pass through stores, repair benches and recycling handover. The prototype maintains a serial-numbered inventory and an ordered event history to make those transitions visible. It is separate from the previous 12 projects because its domain is circular asset management and e-waste traceability rather than cybersecurity analysis, economics teaching, mentoring or research monitoring.

Open index.html in a modern browser (or serve the folder with a local static server). Click **Load fictional demonstration**. It will show 4 assets, 1 awaiting repair, 2 in use/reused, 1 recorded recycling handover, and 9 custody events. The asset details and latest events appear on the right. This is the preferred screenshot scenario.
- Try adding an existing serial to see duplicate rejection.
- Select MON-008, choose Return to service, fill destination Lab 1, reason Bench test completed, append event. Expect zero awaiting repair, 3 in use/reused, 10 events.
- Select SW-023 and attempt transfer. Expect error because recycling closes further events.
- Export custody ledger; the CSV should contain one row per event and seven header columns (at, serial, event, from, to, state, reason).

## Design
Standalone HTML, CSS and JavaScript; in-browser data only. Serial normalization, duplicate rejection and a finite-state workflow are implemented; movement history is appended rather than edited through the interface. Each event stores from, to, event, state, time, reason and serial. Browser storage enables reload persistence; the CSV export escapes delimiter characters and mitigates leading formula prefixes.

## Evaluation and limits
Logic tests exercise 6 concrete assertions against extracted functions from the app (run node test_logic.cjs); logic-tests.txt contains results. A Playwright end-to-end test script (test_browser.py) is supplied but Chromium was not installed as a usable binary in the local testing runtime. Hosted browser workflow verification is documented below. This prototype uses fictional assets only. No authoritative chain-of-custody verification, licensed recycler verification, authenticated multi-user workflow, tamper-evident archive, waste-management compliance or real disposal is established. Local storage can be altered outside the app; no external database is used; the live static demo is linked below.

Faculty review, confirmation of contribution and any institutional submission remain pending.

## Live demonstration and provenance
- [Open the working application](https://profmohit-edu.github.io/campus-engineering-models-2026/P04/index.html)
- [Repository and history](https://github.com/profmohit-edu/campus-engineering-models-2026/tree/main/P04)
- **Implementation:** AI-assisted software; faculty contact Prof. Mohit Tiwari. Synthetic demonstration data. No field validation or institutional adoption is asserted.
- **Automated component verification:** 6 checks passed. Component checks and hosted functional trials are separate.

## Functional browser walkthrough (28 December 2026)
| Function / scenario | Input or action | Observed result |
|---|---|---|
| Fictional asset inventory | Load fictional demonstration | MON-008 Monitor Repair bench Repair; SW-023 Network switch Demo recycler Recycled |
| Return repaired monitor to service | MON-008 returned to Lab 1 after bench test | MON-008 Monitor Lab 1 Reused; MON-008 · Return to service → Reused; QA bench test completed |
| Closed recycled asset cannot move | Attempt to transfer SW-023 after recycling | Recycled assets are closed; new movements are blocked.; Saved locally · 10 recorded events |
| Persisted repaired asset and custody | Reload hosted application | MON-008 Monitor Lab 1 Reused; MON-008 · Return to service → Reused |

Use the corresponding screenshot proof PDF and source evidence register to inspect actual browser states. No personal or student information is used.
