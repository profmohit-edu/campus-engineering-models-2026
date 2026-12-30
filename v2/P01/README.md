# P01 · Accessible Campus Route Planner — Version 2.0
**Academic year:** 2026–27 · **Category:** Software prototype (synthetic engineering demonstration)

**Faculty contact:** Mohit Tiwari | Assistant Professor, Department of Computer Science and Engineering | Bharati Vidyapeeth’s College of Engineering, New Delhi

## Purpose and V2 scope
Extends the original fixed synthetic campus graph with a full schematic editor (add, rename, reposition and remove landmarks; add, edit and remove links), multiple simultaneous temporary closures, three distinct modeled shortest route alternatives, candidate selection, route instruction breakdown and report exports. Changes are reflected when routing and in the preview immediately. Map coordinates are schematic only and do **not** determine distances. State lasts for the current page session; use graph JSON export to retain a copy. No server, credentials, GPS or API is involved.

Open `index.html` directly in a modern browser or serve files with any static local server. The three tabs separate route planner, graph editor and route report/export.

## Method and constraints
The graph is undirected. Positive edge length models distance independently from the display coordinates. A closure excludes a specific link; step-free mode additionally excludes all flagged stair links. Dijkstra's algorithm finds the shortest eligible path. Yen's algorithm generates up to three distinct simple paths by blocking earlier path divergences, excluding root-prefix nodes and selecting the globally next shortest candidate; no repeated nodes. Deterministic tie ordering is by node IDs. Alternatives can share links. Graph supports 1–14 landmarks, at most 32 unique undirected links, bounded schematic coordinates, names unique ignoring case and link length from >0 to 2,000 m. Starting and ending at the same landmark returns a zero-length route. No eligible path is reported explicitly.

## Actual tested baseline
Graph retains six fictional V1 landmarks and nine links. From Gate to Lab, step-free mode, no closure:
- Route 1 = Gate → Cafeteria → Lawn → Lab, **295 m**, 3 segments, 0 stair links.
- Route 2 = Gate → Admin → Cafeteria → Lawn → Lab, **310 m**, 4 segments, 0 stairs.
- Route 3 = Gate → Cafeteria → Lawn → Library → Lab, **405 m**, 4 segments, 0 stairs.
Unrestricted mode gives two shortest alternatives tied at 280 m (each one modeled stair link), followed by 295 m step-free.

## Browser walkthrough (expected from tested logic; separate hosted UI replay required)
1. Open page, keep Gate → Lab, step-free. The default route 295 m and alternative buttons are visible. Click Route 2 to highlight 310 m and four segments. Check the map and segment instructions.
2. In temporary closures check Gate ↔ Cafeteria (selector `[data-close="E4"]`). Result becomes 310 m. In addition close Gate ↔ Admin (`[data-close="E1"]`): no candidate routes, since Gate is isolated. Reset demo to restore.
3. Route constraint = **Any modeled path** (#mode value any) shows 280 m first route and another 280 m alternative. Change start and destination to Gate: 0 m, 0 segments.
4. Reset; select **2 · Edit schematic**. In existing links change Gate ↔ Cafeteria length (#length-E4) from 120 to 300 then Save (`[data-save-edge="E4"]`). Return to planner (#backPlanner): 310 m. Change an existing landmark X or Y and save; preview position changes while route length stays unchanged. Try adding a link with identical endpoints or duplicate pair: validation error with no mutation.
5. Select **3 · Route report & export**: candidate table, route CSV and graph JSON download. Export includes active endpoints, mode and closures for traceability. The graph JSON includes all landmark coordinates, link lengths, closure/stair flags and synthetic-data marker.

## Verification
`node test.js`: **12 checks passed**, including independent exhaustive search for each start/end pair under both modes (72 comparisons), closure rerouting and isolation, route uniqueness, same-point route, changed edge length, new landmark with two new links, invalid graph and endpoint handling. `test-results.txt` is the actual run output. `node --check app.js` passed. These are component/logic checks rather than field/device accessibility verification; hosted UI walkthrough separate.

## Boundaries and provenance
Synthetic and explicitly **not real-world navigation advice**. Step-free only excludes links flagged as stairs; no GPS, campus survey, slope/surface condition, width, ramps/elevators, restricted access, hazards or formal accessibility assessment. No institutional adoption claimed. AI-assisted educational implementation prepared for Mohit Tiwari.
