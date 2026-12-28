# DocReady — Accessible Document Readiness Checker
**Category:** Prototype | AY 2026–27 | Version 1.0
Prepared for Prof. Mohit Tiwari — AI-assisted development, faculty validation pending.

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
Logic tests exercise seven concrete assertions against actual extracted checker functions (run node test_logic.cjs); logic-tests.txt contains results. A Playwright end-to-end script (test_browser.py) is supplied but Chromium was not installed as a usable binary in the testing runtime. Browser screenshots and end-to-end verification, if later available, must be separately captured and documented. Markdown is intentionally a simple subset; escaped or complex nested syntax is not fully parsed. No PDFs, Word documents or rendered websites are inspected. Alternative text quality, decorative-image semantics, table header correctness, readability, colour contrast, reading order, keyboard accessibility and assistive technology performance need manual human checks. No formal certification, actual usage or live deployment is claimed.

Faculty review, confirmation of contribution and any institutional submission remain pending.


## Managed browser demonstration (28 December 2026)
The actual HTML entry point was opened through the local managed Sites preview in Chrome. The browser-proof.jpg file is the direct browser capture. Observed: Eight checks: 2 passed, 5 issues and 1 manual review; explicit findings for heading hierarchy, alt text, links, table headers and sentence length.
The source file SHA-256 is 966349e2bc764b25e18fe3838917e3e5616a0b7ebb8abeaba3b79d53b26f71ca. No remote publication or institutional acceptance is claimed.


## Release evidence
The local browser demonstration was checked on 28 December 2026. The source is AI-assisted, intended for faculty review, and not a certified system or a field-validated institutional implementation. See the suite README for the live link and test instructions.
