# Cloud Backup Recovery Reliability Simulator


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
Run `node test.js` in this directory. Six deterministic checks exercise the original script via a mocked DOM in Node. See test-results.json. Node tests cover extracted logic; separate hosted Chrome demonstration results are documented below.

## Live demonstration and provenance
- [Open the working application](https://profmohit-edu.github.io/campus-engineering-models-2026/M02/index.html)
- [Repository and history](https://github.com/profmohit-edu/campus-engineering-models-2026/tree/main/M02)
- **Implementation:** AI-assisted software; faculty contact Prof. Mohit Tiwari. Synthetic demonstration data. No field validation or institutional adoption is asserted.
- **Automated component verification:** 6 checks passed. Component checks and hosted functional trials are separate.

## Functional browser walkthrough (28 December 2026)
| Function / scenario | Input or action | Observed result |
|---|---|---|
| baseline | Defaults; Run model | 23 of 32 scenarios viable, 14 satisfy both targets; selected Local 8, Cloud 6, Offline 9, No path 9. |
| relaxed targets | RTO 120 min; RPO 24 h | 23/32 viable and 23/32 both targets met; Offline under Site+WAN meets threshold exactly (120 min, 24 h). |
| strict targets | RTO 1 min; RPO 0 h | 23/32 viable but 0/32 both targets met; all selected paths miss both RTO and RPO; 9 have no path. |
| invalid target | RTO 0 min | Invalid Recovery time target (minutes) (range 1–720). No valid result. |

Use the corresponding screenshot proof PDF and source evidence register to inspect actual browser states. No personal or student information is used.
