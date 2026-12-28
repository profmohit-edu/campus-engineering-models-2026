# DocReady — Accessible Document Readiness Checker
**Category:** Prototype | AY 2026–27 | Version 1.0

## Problem and functional workflow
Document authors can overlook headings, meaningful text alternatives and links before publishing course material. DocReady performs deterministic readiness screening on Markdown-style text and author-supplied metadata. It does not automate document tagging or certify accessibility. The focus on publishing readiness and explicit manual-review gates is distinct from previous learning tutors, diaries, smart contract tools, economics and research monitoring applications.

Open index.html in a modern browser. Click **Load fictional example**. The checker should show eight findings: 2 passes, 5 issues and 1 manual-review item. This provides the preferred screenshot scenario with visible functional output.
- Fix the example by setting table metadata to No tables, replacing text with:
  # Lab orientation
  Welcome to the lab.
  ## Safety
  ![Emergency exit sign](exit.png)
  [Lab safety guidance](https://example.org/safety).
- Run readiness check. Expect 7 passes, 0 issues and one mandatory manual review.
- Change language to Hindi and run again; expect two manual-review findings because the sentence-length heuristic is English-specific.
- Download findings TXT; check that it contains the independent state, name and action for each finding.

## Design
Standalone HTML, CSS and JavaScript. Checks: title and language metadata; a simple one-H1 heading hierarchy with skipped-level detection; common Markdown image marker labels; generic hyperlink label patterns; table header metadata; an English-only word-count sentence-fragment heuristic (>25 words); and an always-required rendered accessibility manual check. The local example uses synthetic data and links. The result counts are not a document accessibility score.

## Evaluation and limits
Logic tests exercise seven concrete assertions against actual extracted checker functions (run node test_logic.cjs); logic-tests.txt contains results. A Playwright end-to-end script (test_browser.py) is supplied but Chromium was not installed as a usable binary in the testing runtime. Hosted browser workflow verification is documented below. Markdown is intentionally a simple subset; escaped or complex nested syntax is not fully parsed. No PDFs, Word documents or rendered websites are inspected. Alternative text quality, decorative-image semantics, table header correctness, readability, colour contrast, reading order, keyboard accessibility and assistive technology performance need manual human checks. No formal accessibility certification or actual institutional use is claimed; the static public demo is linked below.

Faculty review, confirmation of contribution and any institutional submission remain pending.

## Live demonstration and provenance
- [Open the working application](https://profmohit-edu.github.io/campus-engineering-models-2026/P05/index.html)
- [Repository and history](https://github.com/profmohit-edu/campus-engineering-models-2026/tree/main/P05)
- **Implementation:** AI-assisted software; faculty contact Prof. Mohit Tiwari. Synthetic demonstration data. No field validation or institutional adoption is asserted.
- **Automated component verification:** 7 checks passed. Component checks and hosted functional trials are separate.

## Functional browser walkthrough (28 December 2026)
| Function / scenario | Input or action | Observed result |
|---|---|---|
| Fictional issue-rich source | Load fictional example | Skipped heading level at line 3; 5; 1 of 1 link labels are generic; 1 of 4 sentence fragments exceed 25 words |
| Corrected document structure | Correct heading hierarchy, alt text, link labels; no tables | Checks passed 7; Issues to address 0; Manual review 1; No tables declared. |
| Hindi language-specific manual review | Select Hindi and test sample Hindi text without images | Checks passed 5; Issues to address 0; Manual review 3; Manual language-appropriate readability review needed. |

Use the corresponding screenshot proof PDF and source evidence register to inspect actual browser states. No personal or student information is used.
