/**
 * Minimal fetch-based API client (no extra dependency).
 * - Base URL from VITE_API_URL (defaults to the dev proxy at /api)
 * - Request timeout
 * - Consistent `ApiRequestError` for every failure mode
 */
const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
const TIMEOUT_MS = 12_000;

export class ApiRequestError extends Error {
  constructor(message, { status = 0, code = 'UNKNOWN', details } = {}) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const FALLBACK_MESSAGES = {
  NETWORK_ERROR: 'Could not reach the server. Check your connection and try again.',
  TIMEOUT: 'The server took too long to respond. Please try again.',
  SERVER_ERROR: 'The server is unavailable right now. Please try again later.',
};

/**
 * @returns {Promise<{ data: any, meta?: object }>} the success envelope
 * @throws {ApiRequestError}
 */
/** `{ a: 1, b: undefined }` → `?a=1` */
const toQueryString = (query) => {
  if (!query) return '';
  const params = new URLSearchParams(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  );
  const text = params.toString();
  return text ? `?${text}` : '';
};

export async function apiRequest(path, { method = 'GET', body, query, signal } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(
    () => controller.abort(new DOMException('Timeout', 'TimeoutError')),
    TIMEOUT_MS,
  );
  const abortFromCaller = () => controller.abort(signal.reason);
  signal?.addEventListener('abort', abortFromCaller, { once: true });

  // Files/Blobs are sent as raw bytes with their own type; everything else as JSON.
  const isFile = typeof Blob !== 'undefined' && body instanceof Blob;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}${toQueryString(query)}`, {
      method,
      // Sends the HttpOnly admin session cookie; harmless for public endpoints.
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': isFile ? body.type : 'application/json' }),
      },
      body: body === undefined || isFile ? body : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (signal?.aborted) throw err; // caller cancelled — let them handle it
    const code = controller.signal.reason?.name === 'TimeoutError' ? 'TIMEOUT' : 'NETWORK_ERROR';
    throw new ApiRequestError(FALLBACK_MESSAGES[code], { code });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abortFromCaller);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // Non-JSON response (e.g. proxy error page) — handled below.
  }

  if (!response.ok || payload?.success !== true) {
    const apiError = payload?.error;
    throw new ApiRequestError(apiError?.message ?? FALLBACK_MESSAGES.SERVER_ERROR, {
      status: response.status,
      code: apiError?.code ?? 'SERVER_ERROR',
      details: apiError?.details,
    });
  }
  return payload;
}
