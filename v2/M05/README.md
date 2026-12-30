# M05 · Network Fairness & QoS Lab — Version 2.0
**Academic year:** 2026–27 · **Category:** Working model (synthetic engineering demonstration)

**Faculty contact:** Mohit Tiwari | Assistant Professor, Department of Computer Science and Engineering | Bharati Vidyapeeth’s College of Engineering, New Delhi

## Purpose and V2 scope
Extends the earlier single-snapshot bandwidth comparison into an editable, deterministic, time-stepped congestion experiment. Users choose 2–60 seconds, bottleneck link capacity, independent finite queues, base delay and traffic patterns for five fictional clients. They can compare equal-weight versus weighted progressive sharing, examine interactive congestion/backlog charts and interval traces, and download all trace rows as CSV or scenario and policy metrics as JSON.

Open `index.html` on a modern browser, either directly or served by a local static server. No credentials, network calls, paid services or external dependencies are required. The three tabs separate scenario editing, policy analysis and export/reproduction. The scenario editor invalidates derived outputs on change until a valid run.

## Method
The model uses **one-second fluid-traffic intervals**, not actual network packets. Five deterministic arrival profiles (steady, lecture, burst, wave; steady mode overrides the patterns) multiply each client's base demand with a repeating six-step pattern. At an interval, offered work = newly arrived Mbit + opening queue Mbit. Each policy uses demand-capped max-min allocation with its respective positive weights. For each client, delivered Mbit ≤ offered Mbit and total delivered Mbit ≤ capacity Mbps × 1 sec. The residual is queued up to the user-set cap; excess is dropped. This yields an explicit conservation identity:

`opening queue + arrivals = served + closing queue + dropped`.

Utilisation = served / available link service across intervals. Active target = min(configured target, current arrivals); only positive targets count. Fairness = Jain index of served/offered fractions for active clients per interval, averaged over defined intervals. The model reports an **estimated backlog delay proxy** equal to base delay + (closing queue Mbit / current allocated Mbps) × 1,000 ms, not measured packet delay. Jitter proxy is mean absolute change of defined delay estimates in consecutive intervals for the same client. Active target hits, delay, jitter, final backlog and drops are separate outputs. No policy is claimed to be universally better.

## Default observed model output (actual Node execution)
12 one-second intervals, 100 Mbps, 100 Mbit queue/client, base delay 8 ms, per-client repeating patterns. Five base demands: [40, 50, 15, 65, 25], weights [3, 1, 4, 1, 1].

| Metric | Equal | Weighted |
|---|---:|---:|
| Utilization | 100% | 100% |
| Active target hits | 48/60 | 37/60 |
| Total dropped Mbit | 823.25 | 859.5 |
| Final queue Mbit | 348.75 | 312.50 |
| Mean estimated delay ms | 2620.63 | 3341.30 |
| Mean jitter proxy ms | 300.24 | 404.96 |
| Mean fairness | 0.621558 | 0.611879 |

## Browser walkthrough (expected from tested logic; separate hosted UI replay required)
1. Open page, click **2 · Policy comparison**. The above baseline renders on cards (UI rounds to one decimal or three fairness decimals), charts show time series, and the client table gives per-flow results.
2. In **1 · Scenario editor**, preset **Severe congestion** (#preset value stress), then **Run both policies** (#run). At 50 Mbps both policies have 24/60 target hits, equal drops 1312 Mbit and final queue 460 Mbit; weighted drops 1372 Mbit and final queue 400 Mbit.
3. Choose **Spare capacity** (280 Mbps), run. Both: target hits 60/60, zero drops, zero ending queue, 70.595% utilization. Brief queued backlog is still possible in this fixture. At capacity 500 Mbps, backlog and drops are zero throughout and both mean delay and jitter proxy are 8 ms and 0 ms respectively.
4. Change Video class target (#target0) to 41 while demand is 40, run. Expect validation error and empty comparison/trace (not stale results). **Reset default** restores the baseline.
5. Select **3 · Trace & export**, choose **weighted** and second 3. Check the table, download trace CSV (header + 120 data rows), and download scenario JSON with both summaries.

## Verification
`node test.js` runs **11 passing independent checks** on the model implementation; `test-results.txt` records actual printed output. Includes old fixture allocations, independent water-level calculation, finite buffer, conservation, spare capacity, invalid inputs and no traffic. `node --check app.js` passed. These are component/logic checks and not UI automation, actual deployment, or empirical validation.

## Boundaries and provenance
All inputs and outputs are synthetic. No live network measurements, packet-level queue scheduling, retransmissions, protocol modeling, topology control or production QoS guarantee. AI-assisted implementation; faculty portfolio: Mohit Tiwari; field validation and institutional adoption not asserted. Do not enter actual personnel or institution traffic records.
