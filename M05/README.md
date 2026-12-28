# M05 · Broadband Network Fairness & QoS Allocation Model
**Category:** Working Model · Academic year 2026–27

**Prepared for Prof. Mohit Tiwari — AI-assisted development, faculty validation pending.**
No institutional deployment or recognition is asserted.

## Purpose
Interactive deterministic model for comparing equal-weight and weighted max-min demand-capped bandwidth allocation under contention. Enter capacity, requested rates, target service rates, priority weights; compute per-client allocations, total utilization, target attainment, and demand-normalized fulfilment fairness.

## Run
Open `index.html` in a browser. No installation, accounts or network needed. Edit link/traffic values and select **Allocate bandwidth**. Reset demo restores the fixture.

## Demonstration fixture (synthetic)
Link capacity 100 Mbps, aggregate request 195 Mbps.

| Client | Demand (Mbps) | Weight | Target (Mbps) | Equal (Mbps) | Weighted (Mbps)|
|---|---:|---:|---:|---:|---:|
| Video class |40|3|30|21.25|40|
| Research sync |50|1|15|21.25|15|
| ERP access |15|4|10|15|15|
| Lab downloads |65|1|20|21.25|15|
| Guest Wi-Fi |25|1|5|21.25|15|

Both allocate the full capacity, meet four of five targets, and leave no bandwidth unused. The equal-weight policy misses the video class target; the weighted policy prioritizes video and instead misses the lab downloads target. Jain fairness over demand-fulfilment fractions: 0.857 equal-weight versus 0.783 weighted. This example demonstrates a concrete priority/fairness trade-off rather than universal improvement.

## Calculations
Find a common progressive-sharing level λ such that rate_i = min(demand_i, weight_i × λ) and total rate does not exceed link capacity. Begin with all nonzero demand flows, increase shared level until a flow reaches its cap or remaining capacity is exhausted, remove capped flow, then redistribute among remaining flows. The equal-weight policy uses weight=1 for every flow. Jain index = (Σ f_i)^2/[nΣ(f_i²)], f_i = allocated/demand for nonzero-demand flows; undefined if all fractions are zero. Target attainment counts only positive targets with allocated rate ≥ target. Utilization is defined only for positive capacity.

## Test evidence
Run `node test_model_node.js`. The test executes the actual embedded UI script using a minimal Node VM DOM fixture. It compares the progressive-filling algorithm against an independent binary-search water-level implementation, independently checks known solutions and covers overcapacity, zero capacity, invalid targets, all weights equal, zero demand, rate caps, fairness and reset. All 17 assertions passed (see `test_results.json`). This is not a browser rendering test. The optional `test_model.py` is a browser validation recipe; Chromium's shell wrapper lacked its executable in the validation environment. Browser preview verification may be recorded separately in the master dossier.

## Limitations
Synthetic steady-state link sharing; no packet queuing, delay, jitter, retransmissions, admission control, TCP dynamics, network topology, real traffic traces or empirical QoS guarantee. Service targets are illustrative and priority weights are user-provided.


## Managed browser demonstration (28 December 2026)
The actual HTML entry point was opened through the local managed Sites preview in Chrome. The browser-proof.jpg file is the direct browser capture. Observed: 100 Mbps link; 195 Mbps requested. Both methods used 100% capacity and met 4/5 client targets, with fairness 0.857 vs 0.783.
The source file SHA-256 is 776533d6e5235934a6596f5664d99694ed6f60c5474a0327c3fa7dd999c662d6. No remote publication or institutional acceptance is claimed.


## Release evidence
The local browser demonstration was checked on 28 December 2026. The source is AI-assisted, intended for faculty review, and not a certified system or a field-validated institutional implementation. See the suite README for the live link and test instructions.
