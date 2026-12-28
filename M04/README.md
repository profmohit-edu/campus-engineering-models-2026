# M04 · Water Tank Demand & Conservation Simulator
**Category:** Working Model · Academic year 2026–27


## Purpose
An interactive, deterministic 24-hour campus infrastructure planning model. Given a finite water tank, opening stock, daily demand, uniform expected supply, rainfall catchment, event hour, capture efficiency and a demand-reduction intervention, it calculates storage, service deficits and overflow for a baseline and paired scenario.

## Run
Open `index.html` in a current browser; no installation, accounts, network or dependencies are needed. Edit fields and click **Run comparison**. Scroll the ledger to view individual hourly records; use Reset demo to restore the reproducible fixture.

## Demonstration fixture (synthetic)
- Capacity 4,000 L; opening stock 2,400 L; total baseline demand 6,400 L.
- Uniform daily supply 2,200 L; fixed synthetic 24-hour demand profile.
- Rainfall 8 mm; catchment 140 m²; capture efficiency 75%; event at hour 13. Computed rain capture 840 L; total supply incl. capture 3,040 L.
- Paired intervention reduces demand uniformly by 20%, giving 5,120 L daily demand.
- Baseline: 965.952 L unmet; 5.952 L closing stock; 5,434.048 L served; no overflow.
- Conservation: 0 L unmet; 320 L closing stock; 5,120 L served; no overflow.
- Mass-balance residual absolute values below 1.2×10^-12 L; the few litres of baseline closing stock can remain because there is unmet earlier demand followed by later inflow.

## Calculations
Capture(L) = rainfall(mm) × area(m²) × capture efficiency. For each hour (h), incoming supply precedes hourly consumption: available = previous stock + inflow; overflow = max(0, available − capacity); served = min(demand, available − overflow); unmet = demand − served; closing stock = available − overflow − served. Weighted demand shape is explicitly normalized to total daily demand. No inferred real campus data.

## Test evidence
Run `node test_model_node.js`. The test executes the application's actual embedded JavaScript in a Node VM with a minimal DOM fixture, exercises input/event handlers and compares numerical output with an independent reference ledger. It passes 22 assertions (see `test_results.json`) covering stock bounds, ledger equality, mass conservation, overflow, empty tank, input rejection and reset. This is not a browser rendering test. The optional `test_model.py` is a reproducible Playwright browser test recipe; on this shell, Chromium's wrapper lacked the executable. Browser preview verification may be recorded separately in the master dossier.

## Limitations
Hourly lumped balance, not a hydraulic network or water-quality assessment. Fixed arbitrary demand shape, uniform supply, single rainfall event, no evaporation/leaks, no weather forecasts or verified actual institution planning data. Results are illustrative, not evidence of realized water savings.

## Live demonstration and provenance
- [Open the working application](https://profmohit-edu.github.io/campus-engineering-models-2026/M04/index.html)
- [Repository and history](https://github.com/profmohit-edu/campus-engineering-models-2026/tree/main/M04)
- **Implementation:** AI-assisted software; faculty contact Prof. Mohit Tiwari. Synthetic demonstration data. No field validation or institutional adoption is asserted.
- **Automated component verification:** 22 checks passed. Component checks and hosted functional trials are separate.

## Functional browser walkthrough (28 December 2026)
| Function / scenario | Input or action | Observed result |
|---|---|---|
| baseline | Defaults; Run comparison | Rain capture 840 L; unmet 966 L baseline, 0 L conserved; closing 6 vs 320 L; zero overflow. Mass residual < 1.2e-12 L. |
| no conservation | Conservation 0%; no other change | 0% conservation: both unmet 966 L, both close at 6 L, 0 L avoided; same 840 L capture. |
| no rain | Rainfall 0 mm, conservation 20% | No rain: 0 L capture, 1806 L vs 543 L unmet, 1263 L avoided; closing 6 vs 23 L; zero overflow. |
| invalid initial | Initial volume 5000 L > capacity 4000 L | Initial release reproduced a validation warning with stale output still shown. This release includes an explicit hide-on-change/invalid-input correction; verify by re-running the case. |

### Validation correction in this release
Results are hidden as soon as inputs are changed, the form is invalid, or scenario validation rejects an input. Results reappear only after successful calculation/reset. Numeric algorithms are unchanged. The focused Node component checks still pass. The initial release flaw and the retest are documented separately in the proof evidence.

Use the corresponding screenshot proof PDF and source evidence register to inspect actual browser states. No personal or student information is used.

### Reset control correction
The hosted regression audit also reproduced the reset button shadowing the native form reset method. Its identifier is now reset-demo, distinct from the HTMLFormElement reset method. Verify: enter initial volume above capacity, Run comparison, then Reset demo. Expected baseline 966 L unmet, conserved 0 L unmet, 840 L captured.
