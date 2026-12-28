# M04 · Water Tank Demand & Conservation Simulator
**Category:** Working Model · Academic year 2026–27

**Prepared for Prof. Mohit Tiwari — AI-assisted development, faculty validation pending.**
No institutional deployment or recognition is asserted.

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


## Managed browser demonstration (28 December 2026)
The actual HTML entry point was opened through the local managed Sites preview in Chrome. The browser-proof.jpg file is the direct browser capture. Observed: 6,400 L baseline demand, 840 L captured rain: 966 L unmet without conservation vs 0 L with 20% conservation; closing stock 6 vs 320 L.
The source file SHA-256 is 1f7934dd2c01017e0c4666dbcc77f68244bbcce21bd706dc918d96a23ddc1c80. No remote publication or institutional acceptance is claimed.


## Release evidence
The local browser demonstration was checked on 28 December 2026. The source is AI-assisted, intended for faculty review, and not a certified system or a field-validated institutional implementation. See the suite README for the live link and test instructions.
