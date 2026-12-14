from __future__ import annotations

import logging
from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from imin.catalog_loader import load_catalog_summaries, load_policy_decode, load_schema_json
from imin.logging_config import configure_logging
from imin.models.claim_simulator import ClaimSimulatorRequest, ClaimSimulatorResponse
from imin.models.policy_decode import CatalogListResponse, PolicyDecode, PolicyType
from imin.simulator.engine import simulate_claim
from imin.simulator.presets import presets_for_type
from imin.pipeline.decode import decode_upload
from imin.pipeline.exceptions import (
    GeminiNotConfiguredError,
    InvalidUploadError,
    OcrNotConfiguredError,
    OcrProcessingError,
    ScanNotSupportedError,
    StructuringError,
)

configure_logging()

logger = logging.getLogger("imin.upload")

app = FastAPI(title="IMIN Extract", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _error_detail(
    message: str,
    *,
    code: str,
    hint: str | None = None,
) -> dict[str, Any]:
    body: dict[str, Any] = {"message": message, "code": code}
    if hint:
        body["hint"] = hint
    return body


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/schema")
def get_schema() -> dict:
    return load_schema_json()


@app.get("/catalog", response_model=CatalogListResponse)
def list_catalog(policy_type: PolicyType | None = None) -> CatalogListResponse:
    items = load_catalog_summaries()
    if policy_type is not None:
        items = [item for item in items if item.policy_type == policy_type]
    return CatalogListResponse(items=items)


@app.get("/catalog/{plan_id}", response_model=PolicyDecode)
def get_catalog_plan(plan_id: str) -> PolicyDecode:
    decode = load_policy_decode(plan_id)
    if decode is None:
        raise HTTPException(status_code=404, detail="Plan not found")
    return decode


@app.get("/simulate/presets")
def list_simulator_presets(policy_type: PolicyType) -> list[dict[str, str]]:
    return [{"id": preset.id, "label": preset.label} for preset in presets_for_type(policy_type)]


@app.post("/simulate/claim", response_model=ClaimSimulatorResponse)
def simulate_claim_endpoint(request: ClaimSimulatorRequest) -> ClaimSimulatorResponse:
    return simulate_claim(request)


def _is_allowed_upload(filename: str, content_type: str | None) -> bool:
    lowered = filename.lower()
    if lowered.endswith((".pdf", ".jpg", ".jpeg", ".png")):
        return True
    return content_type in {"application/pdf", "image/jpeg", "image/png"}


@app.post("/decode/upload", response_model=PolicyDecode)
async def upload_decode(
    policy_type: PolicyType = Form(...),
    file: UploadFile = File(...),
) -> PolicyDecode:
    filename = file.filename or "upload.pdf"
    if not _is_allowed_upload(filename, file.content_type):
        raise HTTPException(
            status_code=400,
            detail=_error_detail(
                "Please upload a PDF or a JPEG/PNG photo of your policy.",
                code="invalid_file_type",
                hint="Digital PDFs, scanned PDFs, and clear phone photos of policy pages are supported.",
            ),
        )

    file_bytes = await file.read()

    try:
        return decode_upload(file_bytes, policy_type, filename, file.content_type)
    except GeminiNotConfiguredError as exc:
        raise HTTPException(
            status_code=503,
            detail=_error_detail(
                str(exc),
                code="gemini_not_configured",
                hint="The server needs a GEMINI_API_KEY before upload decode can run.",
            ),
        ) from exc
    except ScanNotSupportedError as exc:
        raise HTTPException(
            status_code=422,
            detail=_error_detail(str(exc), code="scan_not_supported"),
        ) from exc
    except OcrNotConfiguredError as exc:
        raise HTTPException(
            status_code=503,
            detail=_error_detail(
                str(exc),
                code="ocr_not_configured",
                hint="Server needs GCP Document AI env vars, or upload a digital PDF instead.",
            ),
        ) from exc
    except OcrProcessingError as exc:
        raise HTTPException(
            status_code=422,
            detail=_error_detail(
                exc.user_message,
                code="ocr_failed",
                hint="Use good lighting, avoid blur, and include full policy pages in the photo.",
            ),
        ) from exc
    except InvalidUploadError as exc:
        raise HTTPException(
            status_code=400,
            detail=_error_detail(str(exc), code="invalid_upload"),
        ) from exc
    except StructuringError as exc:
        raise HTTPException(
            status_code=422,
            detail=_error_detail(exc.user_message, code=exc.code, hint=exc.hint),
        ) from exc
    except Exception as exc:
        logger.exception(
            "upload_decode_unexpected filename=%s policy_type=%s",
            filename,
            policy_type.value,
        )
        raise HTTPException(
            status_code=500,
            detail=_error_detail(
                "Something went wrong while decoding your policy. Please try again.",
                code="unexpected_error",
                hint="If this keeps happening, try a different PDF or contact support.",
            ),
        ) from exc
