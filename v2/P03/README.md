# P03 — ConsentTrace: Data retention and consent ledger V2

**Faculty contact:** Mohit Tiwari, Assistant Professor, Department of Computer Science and Engineering, Bharati Vidyapeeth’s College of Engineering, New Delhi. AI-assisted educational implementation. Synthetic records only. No actual processing, institution adoption or compliance validation.

## Launch and workflow
Serve from localhost or HTTPS and open `index.html`; Web Crypto SHA-256 and browser localStorage required for normal operation. No account, API, dependency, or fee. Four sections: overview/alerts; new consent request; decision workflow; local ledger integrity. Use separate simulated roles: Requester requests, Reviewer approves/rejects pending, Records steward revokes an approval or records a retention-due disposition-review marker, Auditor has no write permissions. Role switching is **not authentication**. An approval must be a separate event; duplicate, wrong-role, invalid date/action and incorrect state transitions are rejected.

The record view is derived by replaying events. Each chain entry stores sequence number, UTC timestamp, previous hash, action payload, and SHA-256 over a canonical serialization sorted by keys. Full verification checks hash linkage, chronology, shape and allowed state transitions. Test detects altered copies, internal omission and modified hash. A locally stored chain without external signed checkpoint cannot prevent whole-history rewrite or terminal truncation by a user with local access; no immutability, signing or tamper-proof/security certification is claimed.

Retention review is separate from consent expiry and **does not delete any data**. A disposition marker is allowed only once retention due date arrives. Evaluation date is a read-only projection; transitions use actual current UTC dates. CSV export reflects selected evaluation date. JSON export includes all local event hashes and payloads. Dates use UTC calendar days. No real identities, personal data, legal advice, automated deletion, true authentication, shared server, multi-user controls or production regulatory compliance. Reset removes only P03 demo history.

## Reproducible component checks
```
node test.cjs
```
19/19 independent Node assertions passed (`test-results.json`). Reference fixture 30 Dec 2026: 4 records, 8 events, 1 active, 1 pending, 1 expired, 1 revoked, 2 attention alerts (expiry within 14 days and retention within 14 days); test advances to five records, 12 events, correct hash chain. Altered copy detected at event 1, original still validates. All dates in browser seed relative to UTC today.

## Browser scenarios (expected from component tests)
1. New load Overview: 1 active, 1 pending, 2 attention alerts, 8 events. R001 expiry within 14d; R002 retention within 14d. R003 revoked; R004 awaiting review.
2. **Review workflow** default R004 pending, default role Requester; press Record decision (Approve) and obtain wrong-role error. Set **Demonstration role = Reviewer**, approve R004; 2 active, 0 pending, 9 events. Duplicate approval rejected.
3. Switch role Requester; **New request** defaults DEMO-005/course feedback, future expiry and retention; submit for pending 1 and events 10. Switch Records steward; select R004 and Revoke approved record, then Record decision. 1 active, 1 pending and 11 events. This is simulated.
4. Choose a future evaluation date (today + 5 days for R002); Overview shows R002 **Retention due** while ledger event count stays unchanged. Actual disposition marker cannot be recorded early; a negative test confirms.
5. **Ledger integrity** → Verify existing history reports valid chain; Simulate altered copy detects mismatch at event 1 without altering stored history. Export event JSON and status CSV, reload to see persisted history. Reset via explicit confirmation if needed.

Only the component tests reported above are verified here; separate hosted/browser workflow observation and any real institutional authorization remain distinct.
