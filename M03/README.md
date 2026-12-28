# Energy-Aware Lab Scheduling Model

Prepared for Prof. Mohit Tiwari — AI-assisted development, faculty validation pending.

**Academic year:** 2026–27. **Category:** Working model candidate.

Constraint-aware scheduling model that minimizes daily lab electricity cost while serving practical classes.

## Run
Open index.html in a modern browser; no dependencies or internet. Modify scenario inputs, then click Run model. Reset example restores synthetic defaults.

## Method
Two simultaneous classes per period require distinct labs, adequate seating, and fixed session durations. Enumerate all feasible room pairs independently; choose lowest cost, breaking ties with energy. Energy = (base kW + occupied seats × kW/seat) × hours.

## Limits
Synthetic capacities and power profiles; excludes equipment start-up, cooling, teacher schedules and room transitions. Tariffs are illustrative, not actual BVCOE bills. Only two periods and four groups.

## Verification targets
60+60 concurrent seats: infeasible, because only one lab has capacity 60.
For two 20-seat groups in both periods at zero rates: cost exactly zero; energy-optimal pair Lab 2 and Lab 3.
Default: 6 morning combinations and 4 afternoon combinations = 24; optimized cost no greater than first feasible.

## Default demonstration and expected output
Morning groups 28 and 24 seats, afternoon groups 38 and 18; sessions 2 hours; tariffs ₹8 and ₹12/kWh. Expected optimized cost ₹238.64, energy 23.66 kWh, 19.8% saving over first feasible assignment.

## Automated checks
Run `node test.js` in this directory. Six deterministic checks exercise the original script via a mocked DOM in Node. See test-results.json. generated-output.html is the static HTML capture of the calculated output, not a browser screenshot. Local Chromium was not executable; separate browser verification remains necessary.


## Managed browser demonstration (28 December 2026)
The actual HTML entry point was opened through the local managed Sites preview in Chrome. The browser-proof.jpg file is the direct browser capture. Observed: Default 24 feasible daily combinations: model cost INR 238.64 and 23.66 kWh, 19.8% less cost than first feasible assignment (INR 297.44).
The source file SHA-256 is be76c22738f7b5278926b36dcadc39d81da8a07ceadfaf45a24097e7beb70196. No remote publication or institutional acceptance is claimed.


## Release evidence
The local browser demonstration was checked on 28 December 2026. The source is AI-assisted, intended for faculty review, and not a certified system or a field-validated institutional implementation. See the suite README for the live link and test instructions.
