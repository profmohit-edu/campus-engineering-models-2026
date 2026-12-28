# Cloud Backup Recovery Reliability Simulator

Prepared for Prof. Mohit Tiwari — AI-assisted development, faculty validation pending.

**Academic year:** 2026–27. **Category:** Working model candidate.

Exhaustive deterministic failure-scenario model for backup dependency and recoverability trade-offs.

## Run
Open index.html in a modern browser; no dependencies or internet. Modify scenario inputs, then click Run model. Reset example restores synthetic defaults.

## Method
Five binary failures are enumerated (site, local copy, WAN, cloud copy, offline copy). Local recovery depends on site and local copy; cloud on WAN and cloud copy; offline on its copy only. A path must satisfy RTO and RPO jointly.

## Limits
Scenario counts are not probabilities or empirical reliability. Offline vault independence and fixed restore times are simplifying assumptions. No real cloud services accessed.

## Verification targets
32 subsets of 5 failures; all-failure scenario has no path.
When RTO and RPO both relaxed to 720 min and 168h, exactly 23/32 scenarios offer recovery (offline unavailable and both other paths unavailable in 9 cases).
With defaults, 14/32 satisfy both targets (local or cloud available; offline exceeds targets).

## Default demonstration and expected output
Local/cloud/offline copy ages 2/6/24 hours; restore durations 25/55/120 minutes; RTO 90 minutes; RPO 8 hours. Expected 32 scenarios, 23 with any viable restore path, and 14 meeting both targets.

## Automated checks
Run `node test.js` in this directory. Six deterministic checks exercise the original script via a mocked DOM in Node. See test-results.json. generated-output.html is the static HTML capture of the calculated output, not a browser screenshot. Local Chromium was not executable; separate browser verification remains necessary.


## Managed browser demonstration (28 December 2026)
The actual HTML entry point was opened through the local managed Sites preview in Chrome. The browser-proof.jpg file is the direct browser capture. Observed: Default demonstration: 23/32 combinations had a viable restore path; 14/32 satisfied both targets. All failures produced no path.
The source file SHA-256 is 550d6c26453b5488e1cce9a44ff001020310afbab8270bf59f646d9549117c65. No remote publication or institutional acceptance is claimed.


## Release evidence
The local browser demonstration was checked on 28 December 2026. The source is AI-assisted, intended for faculty review, and not a certified system or a field-validated institutional implementation. See the suite README for the live link and test instructions.
