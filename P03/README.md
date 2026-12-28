# Data Retention & Consent Ledger
**P03 | Software prototype | AY 2026–27**


## Purpose
Demonstrate a purpose-scoped consent register, date-dependent expiry assessment, recorded withdrawal events, and export of record history. Participant codes must use the fictional DEMO-### pattern. No genuine personal data is needed or should be entered.

## Run
Open `index.html` locally in a modern JavaScript-enabled browser. No account, API key, cloud service or additional installation needed. Local storage permission is required to record changes.

## Demonstration and expected output
The initial three fictional records are populated with relative UTC dates so that one is active, one expired and one revoked today.
1. Click Register consent for prefilled DEMO-004, Course feedback, expiry approximately 60 days from today. Active rises from one to two and record R004 appears.
2. Repeat registration without changing purpose/code. The active duplicate is rejected.
3. Revoke DEMO-004 via its row action and confirm the dialog. Counts return to 1 active, 1 expired and 2 revoked. The event history retains both REGISTER and REVOKE events for R004.
4. Set as-of date 100 days in the future, Refresh status. The ledger reports 0 active, 2 expired, 2 revoked without adding an event.
5. Reload to restore today's evaluation date while retaining recorded changes, then export JSON. It includes four consent records and six event records; R004 has both event types.

## Implementation
Record fields: unique demonstration record ID, fictional participant code, enumerated purpose, expiry date, creation timestamp, optional revocation timestamp. The event list records registrations and revocations. Evaluation derives status: before creation, not yet registered; on/after UTC revocation date, revoked; after inclusive expiry, expired; otherwise active. Duplicate active code-purpose pairs and expiry in the past are rejected. State and event history are stored together in browser-local JSON. The status refresh does not change event history.

## Verification
`test_report.json` records 8/8 passing Node DOM/event-handler integration assertions, including duplicate rejection, fictional code validation, revocation, projected expiry, reload persistence and export event integrity. The shared `test_proto_a_node.mjs` reproduces these tests. `fictional_consent_ledger.json` is synthetic export output. Browser rendering and actual device storage behavior require separate validation.

## Limitations
Not a compliance system, no real consent collection, consent/legal basis assessment, human identity verification, automatic deletion, encryption, tamper evidence, authentication, access controls or multi-user synchronization. Browser storage and event history can be manipulated or deleted. Dates use UTC days, not precise high-resolution consent status at an arbitrary time within that day. The rendered event table shows at most 100 entries; export retains all entries from current local state. No claims of regulatory compliance are made.

## Live demonstration and provenance
- [Open the working application](https://profmohit-edu.github.io/campus-engineering-models-2026/P03/index.html)
- [Repository and history](https://github.com/profmohit-edu/campus-engineering-models-2026/tree/main/P03)
- **Implementation:** AI-assisted software; faculty contact Prof. Mohit Tiwari. Synthetic demonstration data. No field validation or institutional adoption is asserted.
- **Automated component verification:** 8 checks passed. Component checks and hosted functional trials are separate.

## Functional browser walkthrough (28 December 2026)
| Function / scenario | Input or action | Observed result |
|---|---|---|
| Fictional baseline | Reset fictional records | DEMO-001 Course feedback; DEMO-002 Research survey; DEMO-003 Newsletter |
| New consent registered | Register DEMO-004 for Course feedback | DEMO-004 Course feedback; R004 REGISTER |
| Duplicate rejected | Register same active code and purpose again | An active record already exists for this code and purpose. |
| Revocation preserved | Revoke DEMO-004 | DEMO-004 Course feedback 2027-02-26 Revoked; R004 REVOKE; R004 REGISTER |
| Future date expiry | Evaluate as of 2027-03-01 | DEMO-001 Course feedback 2027-01-27 Expired; DEMO-004 Course feedback 2027-02-26 Revoked |

Use the corresponding screenshot proof PDF and source evidence register to inspect actual browser states. No personal or student information is used.
