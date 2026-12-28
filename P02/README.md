# Offline Emergency Supply Inventory & Reconciliation
**P02 | Software prototype | AY 2026–27**

Prepared for Prof. Mohit Tiwari — AI-assisted development, faculty validation pending.

## Purpose
Demonstrate a local inventory workflow with receipts, issues, counted-stock reconciliation, reorder warnings, transaction history and portable CSV export. The items and transaction references are fictional.

## Run
Open `index.html` locally in a modern JavaScript-enabled browser. No account, API key, cloud service or installation is needed. Local storage permission is required to record changes. Browser-dependent file-URL storage handling may vary; serving over an authorized local static server also works.

## Demonstration and expected output
Start from reset sample data: Water bottles 24/reorder ≤12; Torches 7/≤5; Work gloves 18/≤10; Blankets 8/≤8. One item starts at or below reorder level.

1. Select Water bottles, Receive stock, quantity 6, reference SIM-001 replenishment. Record movement. Balance rises to 30.
2. Select Issue stock, quantity 22, reference SIM-002 issue. Record movement. Balance falls to 8, so water triggers a reorder alert.
3. Select Reconcile physical count, quantity 5, reference SIM-003 count variance. Record movement. Balance becomes 5, delta −3. Three movements and two reorder alerts are now shown.
4. Attempt to issue 6. Rejected without modifying stock or journal. Fractional quantities and incomplete references are also rejected.
5. Reload the page; the three movements and balance 5 remain in the browser. Download movement CSV and verify chronological movement deltas +6, −22, −3 and balances 30, 8, 5.

## Implementation
Inventory state (item key → integer balance) and ordered ledger entries are saved together as a localStorage JSON record. Receipt adds quantity, issue subtracts quantity, physical count sets balance and records the difference. Invalid quantities, missing notes, negative resulting balances and excessive balances are rejected before committing. Reorder condition is on-hand ≤ configured threshold. No total across unlike item units is inferred.

## Verification
`test_report.json` records 8/8 passing Node DOM/event-handler integration assertions. The shared `test_proto_a_node.mjs` reproduces these tests. `demo_supply_movements.csv` is the exported artificial ledger from that test run. Browser rendering and device-specific storage behavior require separate validation.

## Limitations
This is an educational inventory workflow, not a safety-critical emergency dispatch or regulated stock system. No user accounts, synchronization, auditing guarantees, database/server, inventory item administration, equipment condition tracking, or tamper resistance. Browser data may be deleted by the browser or user. Only synthetic information should be used.


## Managed browser demonstration (28 December 2026)
The actual HTML entry point was opened through the local managed Sites preview in Chrome. The browser-proof.jpg file is the direct browser capture. Observed: Starting stock 24, then 30, 8 and 5 units; three recorded movements and two reorder alerts.
The source file SHA-256 is e74ec4d88cec3e4cb99a7c1cd33f5bf7a8f362a2f680c5411f2241b075206e81. No remote publication or institutional acceptance is claimed.


## Release evidence
The local browser demonstration was checked on 28 December 2026. The source is AI-assisted, intended for faculty review, and not a certified system or a field-validated institutional implementation. See the suite README for the live link and test instructions.
