# M01 | Campus Queue Capacity Simulator — Version 2

**Faculty contact:** Mohit Tiwari | Assistant Professor, Department of Computer Science and Engineering | Bharati Vidyapeeth’s College of Engineering, New Delhi  
**Category:** Working computational model demonstration, AY 2026–27.

## What changed from Version 1

Rather than uniform arrivals and FCFS only, V2 adds four arrival distributions (even, opening-hour rush, two peaks, late rush), priority/non-preemptive vs FCFS dispatch, editable coverage objectives, a 1–12 desk capacity sweep, arrival distribution and waiting-time charts, comparison of class-wise waits under the opposite queue rule, a filterable customer trace, and CSV export. This is not a separate model for duplicate reporting; it is an upgrade of M01.

## Run

Open `index.html` in a current browser or serve the repository root with `python3 -m http.server 8000`. The HTML uses sibling `style.css`, `model.js` and `app.js`; no remote APIs, external libraries, network or credentials required. Use four navigation tabs: Scenario & results, Staffing planner, Customer trace, Method & limits. Input changes invalidate old results until Run simulation. Reset demo restores defaults. CSV exports all simulated customer events independent of trace filter.

## Method

Arrival window = four equal time segments. Deterministic fractional weights allocate arrivals to intervals; profile weights: uniform [1,1,1,1], morning [3.2,.5,.2,.1], double [1.8,.2,1.8,.2], late [.1,.2,.5,3.2]. Priority flags are spread by differences in consecutive cumulative integer counts. Nominal service duration × [1,.75,1.25,1.1,.9] cycles by arrival order; finite-sample mean need not equal nominal. Every customer served by earliest free desk. At dispatch, priority customers already waiting are selected in arrival order before ordinary customers when priority mode enabled. Ongoing service is never interrupted. Waiting time = start minus arrival; P95 nearest rank, target coverage = fraction within wait limit, utilization = busy time/(desks × max(arrival window, last completion)). Recommendation selects smallest desk count from 1–12 satisfying coverage goal with unchanged demand assumptions.

## Verified component outputs & interaction recipe

Inputs at reset: 90 customers, 120-min window, 3 desks, opening-hour rush, priority first, nominal service 4 min, priority share 20%, wait target 10 min, target coverage 90%.

| Browser action to reproduce | Expected numeric results from the tested model |
|---|---|
| Open/reset default | Mean 34.16 min, P95 65.70 min, 24 of 90 within target (26.7%), 66 missed, 88 cleared by 120 min, 98.7% utilization; 18 priority customers. |
| Change desks (#desks) to 8 and Run simulation | Mean 2.16 min, P95 5.68 min, 90/90 within target, zero missed, 37.5% utilization. |
| Reset, choose Even arrivals and Run simulation | Mean 0.66 min, P95 1.33 min, 90/90 within target; recommend 3 desks. |
| Reset, Staffing planner tab | Minimum 8 desks for the specific deterministic scenario; compare all 12 configurations. |
| Reset, Customer trace tab; choose Priority only; Download event CSV | 18 of 90 records displayed; CSV includes header + all 90 records. |
| Enter zero customers, Run simulation | Reject invalid input, hide stale metrics and disable export; Reset demo restores baseline. |

Alternative FCFS on exactly the reset dataset shows average priority/general class waits 34.29/35.17 min versus priority-first 1.16/42.41 min. The reduction for one class does not imply overall improvement or guarantee fairness.

## Verification

Run `node test.js`: **13/13** tests passed in the delivery environment, including hand-calculated FCFS waits [0,1,1,3,4.4], independent event-driven reference comparison, non-preemption, conservation, coverage-based staffing, all-profile/per-desk constraints, invalid inputs, CSV row/field counts and changed-input result. See `test-results.json`.

Run `node ui-smoke.js`: **5/5** minimal DOM fixture wiring checks passed, exercising actual HTML IDs and browser script event handlers (baseline, stale-result invalidation, variation, tabs/filter/export, invalid input/reset). See `ui-smoke-results.json`. This smoke is not browser rendering. Hosted Chrome verification and captured screenshots form separate evidence.

## Limits and provenance

AI-assisted educational software demonstration using fictional data. No actual campus measurements, live operations, breaks, skill assignment, abandonment, random calibration or probabilistic service-level guarantees. Formula-based recommendation is contingent on the synthetic scenario and should not be construed as actual staffing advice. No field validation or institutional adoption asserted.
