# P05 V2 · DocReady — actual document structural screening
**Mohit Tiwari | Assistant Professor, Department of Computer Science and Engineering | Bharati Vidyapeeth’s College of Engineering, New Delhi**  
AY 2026–27 • AI-assisted implementation • fictional educational prototype

## Functional upgrades
- Actual local .docx and .pdf selection (max 15 MB). Files are never uploaded. Bundled fictional DOCX/PDF files use the same byte-level inspector as uploaded files and can be downloaded.
- DOCX: inspect selected OpenXML ZIP entries using the central directory, stored/deflated data, size/CRC checking and strict limits. XML token inspection detects title, language settings, standard heading order, DrawingML descriptive alt text, explicit hyperlink labels and first-table-header marking. Unsupported archives, macro formats, external XML entity declarations and malformed parts are rejected.
- PDF: check actual PDF header/EOF and readable, nonstream object dictionaries for direct title, language, catalog tagging indicators, /MarkInfo (including readable referenced dictionary), and visible page dictionaries. Encrypted PDFs are refused. Object streams/indirect values may be unavailable; those findings are downgraded to manual review rather than asserted failures.
- Independent indicator counts, findings filtered pass/issue/manual, specific remediation checklist, structural details and TXT/JSON report download. All processing is local and no localStorage or external libraries are used.

## Reproduce
Serve repository root via `python3 -m http.server 8000`; open /v2/P05/index.html in a modern browser supporting Blob streams and DecompressionStream('deflate-raw'). For local file:// use select files directly, since bundled sample fetches require HTTP. Run `node test.cjs` under Node 24+; 11/11 checks passed (test-results.txt) using actual fictional fixture bytes, not manufactured display results.

| Scenario | Actions | Expected outputs, verified in core tests |
|---|---|---|
| Actual Word with issues | 01 Choose document → Inspect issue-rich Word sample; or select examples/sample-issues.docx and Inspect selected file | 1 pass, 3 potential issues, 4 manual; paragraphs 7, headings 2, 1 level jump H1→H3, 1 table without marked header, title absent |
| Actual improved Word | 01 Choose document → Inspect improved Word sample | 4 pass, 0 issues, 4 manual; 7 paragraphs, 2 headings H1→H2, one marked table header; title Sample lab handbook |
| Actual untagged PDF | 01 Choose document → Inspect untagged PDF sample | 2 pass, 2 issues, 4 manual; 1 visible /Page dictionary, 7 readable object dictionaries, catalog present, /Lang en-IN and readable title, no readable StructTreeRoot |
| Reject unsupported input | Inspect a text file renamed with .pdf extension or .docx; or inspect with no selected file | Invalid PDF header/EOF, invalid ZIP archive or select-file error; previous findings cleared |
| Remediation/export | 03 Remediate & export → Download TXT report or JSON evidence | Independent findings and actions, limitations and counts in downloadable report; no accessibility score |

## Fixtures
The two .docx fixtures were generated with python-docx and contain fictional headings and a table only; the second corrects the first fixture's title, heading level and table header flag. The PDF was generated with ReportLab and pypdf, containing synthetic text and catalog /Lang; untagged by design. No actual personal or institutional records are present.

## Limitations
This tool is a narrow educational structural screen, not a full Office/PDF parser, rendered accessibility checker, document transformation, WCAG/PDF/UA validation, or conformance certificate. Word supports only standard DOCX main body/style/core XML, not old .doc or rendered page layouts; alt-text quality, images outside inspected main body, tables with complex cells, links in fields, contrast and full reading order require human verification. PDF inspection does not decompress object streams, follow full page trees, extract text/OCR, render, evaluate actual tag quality, or inspect embedded files; readable signals can be incomplete. Results are advisory and explicitly distinguish issues from unavailable/manual evidence. Do not use genuine personal, student or confidential data in a public demo.
