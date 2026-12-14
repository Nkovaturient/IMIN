export interface UploadErrorDetail {
  message: string;
  code?: string;
  hint?: string;
}

export class UploadDecodeError extends Error {
  readonly code: string;
  readonly hint?: string;

  constructor(detail: UploadErrorDetail) {
    super(detail.message);
    this.name = 'UploadDecodeError';
    this.code = detail.code ?? 'unknown';
    this.hint = detail.hint;
  }
}

export function parseUploadErrorResponse(body: unknown, status: number): UploadDecodeError {
  if (body && typeof body === 'object' && 'detail' in body) {
    const detail = (body as { detail?: unknown }).detail;
    if (typeof detail === 'string') {
      return new UploadDecodeError({ message: detail, code: mapStatusToCode(status) });
    }
    if (detail && typeof detail === 'object' && 'message' in detail) {
      const record = detail as UploadErrorDetail;
      return new UploadDecodeError({
        message: record.message,
        code: record.code ?? mapStatusToCode(status),
        hint: record.hint,
      });
    }
  }

  return new UploadDecodeError({
    message: friendlyFallback(status),
    code: mapStatusToCode(status),
  });
}

function mapStatusToCode(status: number): string {
  switch (status) {
    case 400:
      return 'invalid_upload';
    case 422:
      return 'decode_failed';
    case 503:
      return 'service_unavailable';
    default:
      return 'unexpected_error';
  }
}

function friendlyFallback(status: number): string {
  switch (status) {
    case 400:
      return 'That file does not look like a valid PDF upload.';
    case 422:
      return 'We could not decode this policy PDF right now.';
    case 503:
      return 'The decode service is temporarily unavailable.';
    default:
      return 'Something went wrong while decoding your policy.';
  }
}

export function formatUploadErrorForDisplay(error: UploadDecodeError): {
  title: string;
  message: string;
  hint?: string;
} {
  return {
    title: titleForCode(error.code),
    message: error.message,
    hint: error.hint,
  };
}

function titleForCode(code: string): string {
  switch (code) {
    case 'scan_not_supported':
      return 'We could not read this document';
    case 'ocr_not_configured':
      return 'Scan reader not set up on server';
    case 'ocr_failed':
      return 'Could not read your scan or photo';
    case 'gemini_not_configured':
    case 'gemini_unavailable':
    case 'service_unavailable':
      return 'Decode service unavailable';
    case 'validation_failed':
    case 'structuring_failed':
    case 'decode_failed':
      return 'We could not organize your policy';
    case 'invalid_file_type':
    case 'invalid_upload':
      return 'Check your file';
    default:
      return 'Upload decode did not work';
  }
}
