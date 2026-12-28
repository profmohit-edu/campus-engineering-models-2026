# Energy-Aware Lab Scheduling Model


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
Run `node test.js` in this directory. Six deterministic checks exercise the original script via a mocked DOM in Node. See test-results.json. Node tests cover extracted logic; separate hosted Chrome demonstration results are documented below.

## Live demonstration and provenance
- [Open the working application](https://profmohit-edu.github.io/campus-engineering-models-2026/M03/index.html)
- [Repository and history](https://github.com/profmohit-edu/campus-engineering-models-2026/tree/main/M03)
- **Implementation:** AI-assisted software; faculty contact Prof. Mohit Tiwari. Synthetic demonstration data. No field validation or institutional adoption is asserted.
- **Automated component verification:** 6 checks passed. Component checks and hosted functional trials are separate.

## Functional browser walkthrough (28 December 2026)
| Function / scenario | Input or action | Observed result |
|---|---|---|
| baseline | Defaults; Run model | Optimized ₹238.64; 23.66 kWh; first feasible ₹297.44; reduction 19.8%; 24 complete combinations. |
| shorter sessions | 1-hour sessions; unchanged groups and tariffs | Optimized ₹119.32; 11.83 kWh; first feasible ₹148.72; identical 19.8% reduction; same lab assignments. |
| infeasible | Both morning groups require 60 seats | No feasible schedule: morning demand cannot fit simultaneous classes in distinct rooms. |
| invalid seats | Group A requires 0 seats | Invalid Group A morning seats required (range 1–60, integer). No valid result. |

Use the corresponding screenshot proof PDF and source evidence register to inspect actual browser states. No personal or student information is used.
