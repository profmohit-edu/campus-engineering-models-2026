# P04 V2 · CircuTrace — repair and e-waste lifecycle prototype
**Mohit Tiwari | Assistant Professor, Department of Computer Science and Engineering | Bharati Vidyapeeth’s College of Engineering, New Delhi**  
AY 2026–27 • AI-assisted implementation • synthetic educational demonstration only

## Functional upgrades
- Asset registry with unique synthetic IDs, location and lifecycle state; searchable by manual code or external QR scanner that enters text.
- Genuine dynamically encoded QR labels (offline, bundled QRCode for JavaScript, see LICENSE-QR.txt) exportable as SVG. Native QR image recognition is enabled only when BarcodeDetector and qr_code capability are present; otherwise the UI clearly exposes the manual / external keyboard scanner route.
- Repair tickets with explicit open/closed status, reason, timestamps and recorded repair cost; transfer is blocked while a repair is open. Recycling is a terminal state. Append-only UI custody event history with transitions and location.
- Lifecycle dashboard, local browser persistence, asset/ticket/event CSV and whole JSON exports. CSV mitigates spreadsheet formula prefix injection.
- Static, responsive, labelled forms; no servers, accounts, API keys, or external services.

## Reproduce
Serve the parent portfolio through a static HTTP server: `python3 -m http.server 8000` from the repository root, then open /v2/P04/index.html. For file:// usage QR and workflows operate locally; storage availability is browser-dependent. Native scanning support varies. Use **03 Lifecycle reports → Reset fictional sample** to restore defaults.

## Verification
Run `node test.cjs`. Observed 12/12 checks passed (test-results.txt). Tests exercise actual core logic and QR matrix generation from distinct asset payloads, not a physical scanner or institutional audit. A QR encoder generates a standard matrix with a four-module quiet zone in the SVG; camera/photo decoding is conditional on browser support and not independently executed in this environment.

| Scenario | Actions | Expected outputs, verified in core logic tests |
|---|---|---|
| Baseline | Reset sample, open 01 Asset inventory | 4 assets, 2 in use, 1 open repair, 1 recycled, 7 events; MON-008 label |
| Lookup & label | Enter CPU-014 in lookup, Locate asset; Download QR label (SVG) | CPU-014 record selected; distinct encoded matrix and filename CPU-014-QR.svg |
| Return from repair | 02 Repair & custody; MON-008; Return to service; destination Demo lab A; reason Bench tested; cost 150; Record lifecycle event | 4 assets, 3 in use, 0 open repair, 1 recycled, 8 events; T0001 Closed—reused; ₹150 cost; 2 reused items |
| Terminal state | In repair tab choose SW-023, Transfer, destination Demo lab A, reason Test; Record lifecycle event | Recycled assets are closed; movement blocked; event count unchanged |
| Reports and persistence | 03 Lifecycle reports; export CSV/JSON; reload | Lifecycle bar chart; open tickets 0, reused 2, recorded repair cost ₹150; retain current state when storage is available |

## Limitations
Synthetic fixture and user-entered fictional codes only. No real waste processing, legal compliance, recycler verification, authorization, tamper-proof record, real inventory integration, physical scanner test, multiple devices, authenticated access or external audit. The browser local store may be edited or cleared; this is not authoritative chain-of-custody proof. Do not introduce identifiable student/staff/institutional records.
