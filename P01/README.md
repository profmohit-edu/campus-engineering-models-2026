# Accessible Campus Route Planner
**P01 | Software prototype | AY 2026–27**


## Purpose
A graph-based route-planning interface demonstrates how explicit accessibility constraints and a temporary path closure can change the recommended route. The fictional map has six landmarks and nine undirected links. Each link stores length in metres and whether the link is a stair segment. This is not a campus deployment.

## Run
Open `index.html` locally in a modern JavaScript-enabled browser. No installation, account, network service or API key is required. All data is embedded in the file.

## Demonstration and expected output
1. Keep Gate → Lab, Step-free only, no closure. Click Calculate route. The result is Gate → Cafeteria → Lawn → Lab, 295 m, 3 segments (120 + 80 + 95 m).
2. Select Any marked path. The result is Gate → Admin → Lab, 280 m (90 + 190 m; stair link allowed).
3. Select Step-free only and the Gate ↔ Cafeteria temporary closure. Recalculate. The result is Gate → Admin → Cafeteria → Lawn → Lab, 310 m, 4 segments (90 + 45 + 80 + 95 m).
4. Select the same landmark at both ends: 0 m, 0 segments. Choose opposite direction on default route to see an equivalent 295 m path.

The map highlights selected path segments in green, stair links in amber, and closed links in red.

## Implementation
Dijkstra shortest-path algorithm with non-negative lengths, using an undirected adjacency representation over explicit edge records; edges failing the mobility/closure filter are not considered. Distance accumulation and predecessor reconstruction are separate from the SVG visual rendering. Layout is schematic and not to scale.

## Verification
`test_report.json` records 6/6 passing Node-based DOM/event-handler integration assertions, including exact lengths, closure detour, reversed and same-point routes, and landmark rendering structure. The shared `test_proto_a_node.mjs` reproduces these tests. Node results are not browser/device accessibility or field validation. Browser screenshot verification is a separate step.

## Limitations
Synthetic landmarks and lengths only; no GPS, surveying, navigation, slope/surface or lift checks, real-time closures, or certified accessible paths. One closure can be selected simultaneously. Users should not rely on this demonstration for physical navigation.

## Live demonstration and provenance
- [Open the working application](https://profmohit-edu.github.io/campus-engineering-models-2026/P01/index.html)
- [Repository and history](https://github.com/profmohit-edu/campus-engineering-models-2026/tree/main/P01)
- **Implementation:** AI-assisted software; faculty contact Prof. Mohit Tiwari. Synthetic demonstration data. No field validation or institutional adoption is asserted.
- **Automated component verification:** 6 checks passed. Component checks and hosted functional trials are separate.

## Functional browser walkthrough (28 December 2026)
| Function / scenario | Input or action | Observed result |
|---|---|---|
| Step-free baseline | Gate to Lab, step-free only, no closure | 295 m; Gate → Cafeteria → Lawn → Lab |
| Closure reroute | Close Gate ↔ Cafeteria; calculate | 310 m; Gate → Admin |
| Stair-tolerant shorter route | Allow any marked path; no closure | 280 m; Gate → Admin → Lab |
| Same start/destination | Gate to Gate | 0 m |

Use the corresponding screenshot proof PDF and source evidence register to inspect actual browser states. No personal or student information is used.
