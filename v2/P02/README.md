# P02 — SupplyTrack: Offline inventory V2

**Faculty contact:** Mohit Tiwari, Assistant Professor, Department of Computer Science and Engineering, Bharati Vidyapeeth’s College of Engineering, New Delhi. AI-assisted educational implementation. All records fictional; no institutional deployment or safety-critical use is claimed.

## Launch and functions
Serve from localhost or HTTPS, open `index.html` and allow browser storage. No account, API, npm package or fee. Four responsive sections: stock dashboard; scanner/manual barcode and receive/issue/reconcile forms; filterable movement history; item catalogue and reorder threshold configuration. Reports export real CSV content via a browser Blob. LocalStorage preserves this demo’s state across reloads. Stock is tracked per item and unit (no invalid total across unlike units). Receive adds quantity, issue subtracts quantity, counted-stock reconciliation replaces balance while writing a signed delta to history. Negative stock, duplicate codes, fractions, invalid inputs and incomplete references are rejected.

The service worker is scoped to this directory (`./`), with versioned app-shell cache including all local assets; load once while online under HTTPS/localhost. The application shows online/offline and cache status. Browser support determines whether install is offered. Keyboard wedge scanners work as text input plus Enter; manual codes are always available. Optional native BarcodeDetector camera workflow attempts detection only on supporting, permission-granting browsers; there is no JS barcode-decoding fallback. Actual physical camera/scanner operation is NOT established. This is not a real emergency service or stock audit system: local data are editable/deletable, no sync, security assurances, real equipment, or disaster-readiness validation.

## Reproducible component checks
```
node test.cjs
```
14 independent assertions passed (see `test-results.json`). Exact baseline: 4 SKUs, one reorder alert, zero movements, zero out-of-stock. Test workflow water bottles 24→30→8→5 with deltas +6, −22, −3. New demo item and adjustable threshold yield 5 SKUs, 3 reorder alerts, 3 movements.

## Browser scenarios (expected from component test)
1. Stock dashboard (default or Item catalogue → Reset demo inventory). Initial KPI 4 SKUs / 1 at reorder / 0 moves, Blankets has 8 units and threshold 8.
2. **Scan & movements**: barcode DEMO-1001 → Find barcode matches Water bottles, 24. Movement Receive stock, qty 6, ref SIM-001; then Issue stock qty 22 ref SIM-002. Water becomes 8 and reorder alert count 2.
3. Same pane Reconcile physical count qty 5 ref SIM-003. Water 5; attempt Issue stock qty 6 (SIM-004), error and no change. **Stock history** shows three entries: +6, −22, −3 with before/after 24→30→8→5. Filter history and Export filtered CSV.
4. **Item catalogue**: add DEMO-1005, First-aid demonstration packs (15 packs, threshold 5). Duplicate rejected. Adjust threshold to 15 to trigger a third alert, see 5 SKUs in dashboard, reload and verify history remains.
5. After service worker reports ready, reload offline via browser network controls; no network access or real campus service is needed; restore online afterward. Check labels and offline badge. Camera operation is optional and not required.

Automated component checks do not substitute for hosted browser functional or human field validation; only actually performed browser tests should be recorded as observed.
