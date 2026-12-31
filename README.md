# Cerebro Document QA
[Live demo](https://danielconstante8-cyber.github.io/cerebro-document-qa/demo/?lang=en) · [Español](README.es.md) · [Português](README.pt.md)

Conversion quality review, not OCR. Compare trustworthy source text by page against Markdown; flag absent words/fragments, exact numeric tokens, special symbols, missing page labels, and potential missing text table rows. Inspect each candidate with page and line provenance for fragments/rows; export a local JSON report.

## How
1. Obtain reliable source text locally. If you already have Poppler, `pdftotext input.pdf source.txt` creates form-feed page boundaries. For scans, first extract/review OCR separately (e.g. ScanGuard CLI); an incomplete source makes comparison incomplete. PDF binary import is not implemented.
2. Paste or import source TXT and converted MD (UTF-8). For reliable page mapping, insert markers `<!-- page: 1 -->` on separate lines in both inputs. Source form-feeds also count as sequential page labels. Duplicate/out-of-range markers or preamble before first marker are rejected. Empty source sections are flagged. Unmarked multi-page output is matched globally, not page by page.
3. Compare and manually review. JSON export requires explicit review checkbox and includes excerpts.
4. Limits: 200 marked/source form-feed sections, 500,000 characters per input, 2 MB imports; up to 80 examples per category per source section, first 500 eligible fragments checked per page.

## Interpretation
Word recall is based on a multiset of Unicode letter/number tokens, not meaning or word order. Fragments use exact normalized groups of 3–5 tokens, so OCR variants and reflow can cause false positives. Exact numeric token counts and symbols are sensitive to formatting. Table QA compares source pipe-delimited row cells to output pipe-delimited rows with same order; it cannot infer PDF table structure, merged cells or layout. Global match cannot establish which page supplied text. Page markers are supplied by user, not verified against the PDF. Never infer conversion fidelity from a high score alone. No images, PDF extraction or visual verification.

This tool was motivated by historical community reports [MinerU #4311](https://github.com/opendatalab/MinerU/issues/4311) (multi-page table continuation) and [#4056](https://github.com/opendatalab/MinerU/issues/4056) (special symbols/layout). Both closed; no claim of a current MinerU defect or affiliation.

Local-first: no network APIs, storage or analytics; CSP denies connections. Original files unchanged, reports may include sensitive text; review before sharing. Browser/OS may retain input history/downloads. MIT covers app code. Run `node tests/test.cjs`. Synthetic examples only.

## Native macOS helper (v0.1.1)
With Swift and Apple PDFKit available:
```sh
swift cli/pdf-to-page-text.swift input.pdf new-source.txt
```
Reads the PDF text layer only, preserves all physical page labels (including empty), writes a new UTF-8 TXT without overwriting, and lists pages with no extractable text on stderr. Does not OCR or recover scanned text, does not validate reading order. 100 MB PDF / 200 pages / 500,000 UTF-16 units of extracted text limits. Tested on macOS with a generated 3-page PDF (blank page 2), SHA-256 unchanged and overwrite refusal. Run `sh tests/test-pdf.sh`. Not tested on Windows/Linux; use separately installed Poppler there.
