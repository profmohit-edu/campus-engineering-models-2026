# M03 — Energy-Aware Lab Scheduling Model, Version 2

**Faculty contact:** Mohit Tiwari | Assistant Professor, Department of Computer Science and Engineering | Bharati Vidyapeeth’s College of Engineering, New Delhi.

## Run and features
Open `index.html` through the demonstration portfolio or a local static server (no API calls or paid dependencies). Three independent workspace tabs provide a scenario editor, weekly timetable with charts and allocation ledger, and explanatory/export tools. Editable CSV-like records represent rooms, closures, four time-of-day rates, faculty availability and 15 example classes across a five-day week. Reset restores fictional input; an explicit conflict preset adds a deliberate faculty double booking. Editing an input invalidates prior results. Feasible scenarios can export both optimized and first-feasible CSV schedules.

## Engineering method
For each fixed two-hour slot, match classes to distinct eligible rooms. A room must fit class capacity and be open; GPU classes require GPU rooms, while general classes may use either. Every faculty member must be available and assigned to at most one class at the slot. A dynamic program over occupied-room bitmasks minimizes slot cost, using lowest kWh as a tie-break. The reference is the first feasible room matching using supplied inventory order and class order. Summing slot minima gives the minimum under this independent fixed-slot model—not a global optimization of movable start times or faculty workload. Energy = (base kW + kW/seat × occupied seats) × 2 h. Cost = energy × time-of-day tariff. A complete infeasible schedule produces no savings claim or partial result.

## Reproducible initial example
- 15 classes, 4 fictional rooms, 5 faculty; 5 days × 4 timeslots.
- Optimized ₹875.52 and 98.11 kWh; first-feasible ₹1,351.64 and 146.16 kWh; difference ₹476.12 (35.2% of baseline).
- C01 assigned Lab-D; C02 assigned Lab-C. C10, with 45 GPU seats, assigned Lab-A. Lab-C closure Fri@11:00 causes C14 to use Lab-A.
- 11/11 automated checks passed with Node, including independent exhaustive matching on each occupied scenario slot, exact default metrics, capacity/type/closure/faculty constraints, conflict rejection, tariff and CSV tests. Run `node test.js` and inspect `test-results.json`.

## Hosted browser walkthrough targets
These expected values come from executed Node model tests. Hosted browser execution/screenshots are a separate verification step.
1. **Default:** Click Optimize weekly timetable. Expect 15 classes, ₹875.52 optimized, 98.11 kWh, ₹1,351.64 baseline, 35.2% modelled reduction. Inspect weekly timetable and daily comparison chart.
2. **Changed tariffs:** Scenario editor → set all four tariff inputs to 0 → optimize. Expect ₹0 cost, 98.11 kWh, modelled reduction N/A. This demonstrates energy tie-break.
3. **Failure:** Scenario editor → Try faculty conflict → Optimize. Expect no feasible timetable, faculty F01 double-booked Mon@09:00, complete allocation and exports unavailable. Reset restores defaults.
4. **Room closure/fit failure:** In default weekly classes change C01 and C02 seats to 60; both need sole adequate room Lab-A at Mon@09:00. Optimize. Expect no distinct-room assignment possible; no misleading partial output.
5. **Export:** Reset, optimize, select Method & export and download optimized and baseline CSV. Each should contain header + 15 assignments.

## Limits and provenance
All values are fictional and edited only in a static local browser. Tariffs are illustrative; no actual campus energy measurement, deployment, or institutional adoption is asserted. Fixed slots, linear power, and separability are assumptions; time-slot reassignment, HVAC, travel, transitions and measured loads are excluded. AI-assisted software development, intended for academic demonstrations and independent faculty validation.
