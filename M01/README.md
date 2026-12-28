# Campus Queue Capacity Simulator


**Academic year:** 2026–27. **Category:** Working model candidate.

Discrete-event model for a campus service counter: compare capacity, waiting time and service-level compliance.

## Run
Open index.html in a modern browser; no dependencies or internet. Modify scenario inputs, then click Run model. Reset example restores synthetic defaults.

## Method
Uniform arrival spacing, fixed repeating service-time multipliers and earliest-available-counter allocation generate an event trace. All arrivals are served; utilization uses the longer of the arrival window and completion horizon.

## Limits
No stochastic calibration, abandonment, breaks or priority queues. Repeating service durations are illustrative, not measurements. P95 is nearest-rank.

## Verification targets
1 arrival, 1 counter, 4-minute service: zero wait, clearance 4.
5 arrivals over 5 minutes, 1 counter, 4-minute nominal service: waits [0,3,7,9,14] minutes (mean 6.6, P95 14).
Compare extra counter as a capacity planning scenario.

## Default demonstration and expected output
90 customers over 120 minutes; 2 service counters; nominal service duration 4 min; wait target 10 min. Expected mean wait 29.24 min, P95 55.67 min, 74/90 beyond target, 59/90 finish within arrival window, clearance 182 min, utilization 98.9%.

## Automated checks
Run `node test.js` in this directory. Six deterministic checks exercise the original script via a mocked DOM in Node. See test-results.json. Node tests cover extracted logic; separate hosted Chrome demonstration results are documented below.

## Live demonstration and provenance
- [Open the working application](https://profmohit-edu.github.io/campus-engineering-models-2026/M01/index.html)
- [Repository and history](https://github.com/profmohit-edu/campus-engineering-models-2026/tree/main/M01)
- **Implementation:** AI-assisted software; faculty contact Prof. Mohit Tiwari. Synthetic demonstration data. No field validation or institutional adoption is asserted.
- **Automated component verification:** 6 checks passed. Component checks and hosted functional trials are separate.

## Functional browser walkthrough (28 December 2026)
| Function / scenario | Input or action | Observed result |
|---|---|---|
| baseline | Default; Run model | Mean wait 29.24 min; P95 55.67 min; 74/90 missed target; 59/90 completed in 120 min; clearance 182.00 min; utilization 98.9%; +1 counter mean/P95 0.38/1.00 min. |
| three counters | Change to 3 counters; Run model | Mean/P95 0.38/1.00 min; 0/90 misses; 88/90 completed; clearance 123.33 min; utilization 97.3%; fourth counter gives 0.00 mean/P95. |
| single customer | 1 arrival, 2 counters; Run model | Mean/P95 0.00/0.00 min; no misses; 1/1 complete; clearance 4.00 min; utilization 1.7% (=4/(2×120)). |
| invalid arrivals | 0 arrivals; Run model | Invalid Customers arriving (range 1–500, integer). No valid result. Correct inputs and run again. |

Use the corresponding screenshot proof PDF and source evidence register to inspect actual browser states. No personal or student information is used.
