# Campus engineering models and prototypes: 2026–27

Ten independently runnable educational software demonstrations, using only fictional/synthetic examples. AI-assisted development prepared for Prof. Mohit Tiwari; faculty contribution and validation remain to be confirmed. This is not an official college deployment. No personal or student records are needed.

## Portfolio

| ID | Category | Project documentation and source | Automated component checks |
|---|---|---|---:|
| M01 | Working Model | [Campus Queue Capacity Simulator](M01/README.md) | 6 |
| M02 | Working Model | [Cloud Backup Recovery Reliability Simulator](M02/README.md) | 6 |
| M03 | Working Model | [Energy-Aware Lab Scheduling Model](M03/README.md) | 6 |
| M04 | Working Model | [Campus Water Tank Demand and Conservation Simulator](M04/README.md) | 22 |
| M05 | Working Model | [Broadband Network Fairness and QoS Allocation Model](M05/README.md) | 17 |
| P01 | Prototype | [Accessible Campus Route Planner](P01/README.md) | 6 |
| P02 | Prototype | [Offline Emergency Supply Inventory and Reconciliation](P02/README.md) | 8 |
| P03 | Prototype | [Data Retention and Consent Ledger](P03/README.md) | 8 |
| P04 | Prototype | [CircuTrace - Repair and E-Waste Chain-of-Custody Tracker](P04/README.md) | 6 |
| P05 | Prototype | [DocReady - Accessible Document Readiness Checker](P05/README.md) | 7 |

## Reproduce locally
Run `python3 -m http.server 8000` in the repository, then open http://localhost:8000. Each project has its own README with fixture, method, limits and test details. The automated tests are specification checks, not independent validation or evidence of real-world effectiveness.

## Data and safety
Do not enter real personal data, institutional records, or security credentials into these demonstrations. Browser-local records are not production storage. Each application works without remote APIs, authentication or paid services. No implied patent or accreditation claims.

## Tests
`node M01/test.js`, `node M02/test.js`, `node M03/test.js`, `node M04/test_model_node.js`, `node M05/test_model_node.js`, `node test_proto_a_node.mjs`, and `node P04/test_logic.cjs`, `node P05/test_logic.cjs`; use project READMEs for setup and invocation details.
