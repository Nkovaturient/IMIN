# IMIN — Insurance policy walkthrough

Educational 3D decoder for Indian insurance policies.

## Run locally

### 1. API (FastAPI)

```bash
cd IMIN/extract
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
export GEMINI_API_KEY=your_key_here   # required for upload decode
export GEMINI_MODEL=gemini-3.6-flash  # optional
.venv/bin/uvicorn imin.main:app --reload --port 8000
```

### 2. Web (Next.js)

```bash
cd IMIN/web
npm install
npm run dev
```

Open http://localhost:3000

### Environment variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `GEMINI_API_KEY` | Yes (upload) | Gemini structuring for uploaded PDFs |
| `GEMINI_MODEL` | No | Defaults to `gemini-3.6-flash` |
| `GCP_DOCUMENT_AI_*` | No | Reserved for v2.2 OCR slice |

Upload decode is **ephemeral**: PDFs are processed in API memory only (never written to disk). The structured decode JSON lives in **browser sessionStorage** only.

### Export JSON schema from Pydantic

```bash
cd IMIN/extract
.venv/bin/python scripts/export_schema.py
```

## Structure

- `extract/` — FastAPI + upload pipeline (PyMuPDF → Gemini → PolicyDecode)
- `web/` — Next.js chapter walkthrough UI
- `data/catalog/` — hand-authored catalog decodes (health, term, life, savings)
- `schema/` — exported JSON schema

## Upload pipeline (v1)

1. **Inspect** — PyMuPDF checks for extractable text (digital PDF)
2. **Extract** — pdfplumber tables + pymupdf4llm markdown
3. **Structure** — Gemini Flash → `PolicyDecode` with source citations
4. **Validate** — citation excerpts must appear in extracted page text

Scanned/image PDFs return **422** until Document AI OCR ships (v2.2).

## v2 roadmap

1. **v2.1 — Claim simulator** — preset + free-text scenarios, citation-grounded covered/excluded/conditional verdicts *(shipped)*
2. **v2.2 — Document AI OCR** — phone photos and scanned PDFs through same upload form
3. **v2.3 — Catalog scale** — 15–20 term plans, more health/savings, IRDAI UIN index
4. **v2.4 — Animated walkthrough intro** — skippable 3D welcome before chapter steps
5. **v2.5 — Hindi / Hinglish** — UI and decode copy layer
6. **v2.6 — Motor / home types** — optional signed-in save of decode JSON (still no PDF vault)
