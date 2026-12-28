# Campus Queue Capacity Simulator

Prepared for Prof. Mohit Tiwari — AI-assisted development, faculty validation pending.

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
Run `node test.js` in this directory. Six deterministic checks exercise the original script via a mocked DOM in Node. See test-results.json. generated-output.html is the static HTML capture of the calculated output, not a browser screenshot. Local Chromium was not executable; separate browser verification remains necessary.


## Managed browser demonstration (28 December 2026)
The actual HTML entry point was opened through the local managed Sites preview in Chrome. The browser-proof.jpg file is the direct browser capture. Observed: 90 synthetic arrivals in 120 minutes, two counters: mean wait 29.24 min, P95 55.67 min, 74/90 beyond target. Three counters: mean wait 0.38 min.
The source file SHA-256 is eb66816a190adb05c764894c1d8e6101fc7ff2c8793fd2df540cdafa0ac76b89. No remote publication or institutional acceptance is claimed.


## Release evidence
The local browser demonstration was checked on 28 December 2026. The source is AI-assisted, intended for faculty review, and not a certified system or a field-validated institutional implementation. See the suite README for the live link and test instructions.
