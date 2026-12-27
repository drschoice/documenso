import { APP_DOCUMENT_UPLOAD_SIZE_LIMIT } from '../constants/app';

const MB = 1024 * 1024;

/**
 * Largest body accepted for any request that isn't a file upload: JSON for
 * tRPC and the APIs, and form posts. zod 3 needs about 150 bytes of heap per
 * array element it parses, so an unbounded JSON body lets one request take
 * gigabytes. The largest real JSON bodies are a base64 signature image or
 * avatar, a few MB at most.
 */
export const MAX_REQUEST_BODY_BYTES = 10 * MB;

/**
 * How many full-size PDFs one multipart upload may carry, plus room for the
 * JSON payload that travels alongside the files.
 */
const MAX_UPLOAD_FILES_PER_REQUEST = 10;

export const maxMultipartBodyBytes = (uploadLimitMb = APP_DOCUMENT_UPLOAD_SIZE_LIMIT) =>
  uploadLimitMb * MB * MAX_UPLOAD_FILES_PER_REQUEST + MAX_REQUEST_BODY_BYTES;

export const isMultipartRequest = (contentType: string | undefined) =>
  (contentType ?? '').trim().toLowerCase().startsWith('multipart/form-data');
