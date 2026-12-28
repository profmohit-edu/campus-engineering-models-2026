# CircuTrace — Repair & E-Waste Chain-of-Custody Tracker
**Category:** Prototype | AY 2026–27 | Version 1.0
Prepared for Prof. Mohit Tiwari — AI-assisted development, faculty validation pending.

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
Logic tests exercise 6 concrete assertions against extracted functions from the app (run node test_logic.cjs); logic-tests.txt contains results. A Playwright end-to-end test script (test_browser.py) is supplied but Chromium was not installed as a usable binary in the local testing runtime. Browser screenshots and end-to-end verification, if later available, must be separately captured and documented. This prototype uses fictional assets only. No authoritative chain-of-custody verification, licensed recycler verification, authenticated multi-user workflow, tamper-evident archive, waste-management compliance or real disposal is established. Local storage can be altered outside the app; no actual external database or live URL is claimed.

Faculty review, confirmation of contribution and any institutional submission remain pending.


## Managed browser demonstration (28 December 2026)
The actual HTML entry point was opened through the local managed Sites preview in Chrome. The browser-proof.jpg file is the direct browser capture. Observed: Four assets tracked: one awaiting repair, two in service/reused and one recorded as recycled; nine events displayed.
The source file SHA-256 is 3e0a7768c12c75dedd80fb0b9a05ffd79edcddb9353d0e0218ec2cdeb6ec6138. No remote publication or institutional acceptance is claimed.


## Release evidence
The local browser demonstration was checked on 28 December 2026. The source is AI-assisted, intended for faculty review, and not a certified system or a field-validated institutional implementation. See the suite README for the live link and test instructions.
