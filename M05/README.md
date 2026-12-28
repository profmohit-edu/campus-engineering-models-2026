# M05 · Broadband Network Fairness & QoS Allocation Model
**Category:** Working Model · Academic year 2026–27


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

## Live demonstration and provenance
- [Open the working application](https://profmohit-edu.github.io/campus-engineering-models-2026/M05/index.html)
- [Repository and history](https://github.com/profmohit-edu/campus-engineering-models-2026/tree/main/M05)
- **Implementation:** AI-assisted software; faculty contact Prof. Mohit Tiwari. Synthetic demonstration data. No field validation or institutional adoption is asserted.
- **Automated component verification:** 17 checks passed. Component checks and hosted functional trials are separate.

## Functional browser walkthrough (28 December 2026)
| Function / scenario | Input or action | Observed result |
|---|---|---|
| baseline | 100 Mbps default demand 195 Mbps and weights | 195 Mbps demand on 100 Mbps; 100% utilization; 4/5 targets both; fairness 0.857 equal vs 0.783 weighted; weighted allocation [40,15,15,15,15]. |
| no congestion | Capacity 250 Mbps; same clients | 250 Mbps capacity, 195 Mbps demand; 78% utilization; 5/5 targets each; fairness 1.000 both; 55 Mbps unused. |
| high congestion | Capacity 50 Mbps; same clients | 50 Mbps capacity; 145 Mbps oversubscription; 100% used; 2/5 targets each; fairness 0.764 equal vs 0.556 weighted. |
| invalid target | Video target 41 Mbps > 40 Mbps demand | Initial release reproduced a validation warning with stale output still shown. This release includes an explicit hide-on-change/invalid-input correction; verify by re-running the case. |

### Validation correction in this release
Results are hidden as soon as inputs are changed, the form is invalid, or scenario validation rejects an input. Results reappear only after successful calculation/reset. Numeric algorithms are unchanged. The focused Node component checks still pass. The initial release flaw and the retest are documented separately in the proof evidence.

Use the corresponding screenshot proof PDF and source evidence register to inspect actual browser states. No personal or student information is used.
