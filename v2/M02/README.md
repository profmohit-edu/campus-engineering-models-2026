# M02 | Cloud Backup Recovery Reliability Simulator — Version 2

**Faculty contact:** Mohit Tiwari | Assistant Professor, Department of Computer Science and Engineering | Bharati Vidyapeeth’s College of Engineering, New Delhi  
**Category:** Working computational model demonstration, AY 2026–27.

## What changed from Version 1

V2 keeps the exhaustive failure-space analysis and adds editable detection overhead, seven alternative backup combinations with monthly cost estimates, budget-aware deterministic ranking, a disaster drill with selectable preset/custom failures, an illustrative recovery timeline including verification, per-path availability and objective checks, filterable 32-case matrix, and downloadable scenario CSV. This is an upgrade of M02, not another independently reportable model.

## Run

Open `index.html` in a current browser or serve from the repository root with `python3 -m http.server 8000`. All scripts/styles are local siblings; no internet, API credentials, network backup operations, or cloud costs. Navigate Configure & compare, Disaster drill, Scenario matrix, Method & limits. Analyze after configuration edits (stale results are invalidated). Reset demo restores defaults.

## Method & interpretation

Exhaustive enumeration of five binary failure flags (site, local copy, WAN, cloud copy, offline copy), yielding 32 cases. Local needs site + local; cloud needs WAN + cloud; offline requires its own copy. A path must first be enabled and accessible, then meet both RTO and RPO. Elapsed recovery = detection overhead + supplied restore duration; restore duration includes locate/recover/verify phases, shown as fixed 20/65/15% shares. Recovery point is supplied copy age. Select quickest objective-compliant path, then lower age, then fixed path order; if no compliant one, show quickest available path and report missed objective(s). No recoverable path means no fabricated timeline. Cost ranking examines seven distinct nonempty copy sets, only those within budget, ordered by most cases meeting both targets, then most recoverable cases, then lowest expense. Scenario counts do not represent probabilities.

## Verified component outputs & interaction recipe

Default: RTO 90 min, RPO 8 h, detection 10 min, ₹2,500 monthly budget. Local age 2 h / restore 25 min / ₹900; cloud age 6 h / restore 55 min / ₹1,800; offline age 24 h / restore 120 min / ₹500; all enabled by default.

| Browser action to reproduce | Expected numeric results from tested model |
|---|---|
| Open/reset default | Current cost ₹3,200; 23/32 recoverable; 14/32 meet both targets; 9 unrecoverable. Affordable recommendation Local + Offline (₹1,400, 8/32 both targets, 20/32 viable). |
| Change #budget to 3500 and Analyze backup strategy | Recommends all three copies: ₹3,200, 14/32 both targets and 23/32 viable. |
| Disaster drill tab, choose Site and WAN lost (preset value site,wan), Run drill | Offline selected; elapsed 130 min, age 24 h; both objectives missed. Timeline includes elapsed 0–10 detection, 10–34 locate, 34–112 restore, 112–130 verify. |
| Disaster drill, All assets unavailable, Run drill | No path; no timeline; explicit unrecoverable status. |
| Reset; Scenario matrix, Unrecoverable filter, Download scenario CSV | 9 of 32 displayed; file includes header and all 32 combinations. |
| Set RTO 0 and Analyze backup strategy | Reject invalid input, no stale model output or export; Reset restores baseline. |

Setting RTO 130, RPO 24 (unchanged detection and all copies enabled) yields 23/32 meeting both objectives. Setting RTO 1 min, RPO 0 h yields zero objective-compliant cases but the same 23/32 physically recoverable.

## Verification

Run `node test.js`: **15/15** Node component assertions passed, including independent Boolean enumeration, target boundaries, no-path state, timeline continuity, slower compliant path preference, cost/budget/tie ranking, disabled paths, invalid input and CSV integrity. See `test-results.json`.

Run `node ui-smoke.js`: **6/6** minimal DOM fixture wiring smoke checks passed, including actual default cards, preset changes, timeline/no-path feedback, matrix filter/export trigger, budget changes and invalid-input/reset. See `ui-smoke-results.json`. This is script wiring, not browser rendering; hosted browser evidence is separate.

## Limits and provenance

AI-assisted educational software demonstration, fictional configuration and user-defined illustrative prices. No empirical reliability estimates, actual disaster execution, correlation modelling, workload-specific dependencies, storage capacity or regulatory validation. The fixed timeline shares are synthetic, not measured restore phases. No backup provider accessed and no field deployment or institutional adoption claimed.
