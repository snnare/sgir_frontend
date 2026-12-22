import axios from 'axios';

interface FastApiValidationItem {
  msg?: string;
  [key: string]: unknown;
}

interface ApiErrorPayload {
  detail?: string | FastApiValidationItem[] | Record<string, unknown>;
  message?: string;
}

/**
 * Extracts a human-readable message from an unknown thrown error (Axios / FastAPI / Error).
 */
export function getApiErrorMessage(error: unknown, fallback = 'Ocurrió un error inesperado'): string {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === 'string' && detail.trim()) {
      return detail;
    }
    if (Array.isArray(detail)) {
      return detail
        .map((item) => (typeof item === 'string' ? item : item?.msg || JSON.stringify(item)))
        .join(', ');
    }
    if (detail && typeof detail === 'object') {
      return JSON.stringify(detail);
    }
    if (typeof error.response?.data?.message === 'string') {
      return error.response.data.message;
    }
    if (error.message) {
      return error.message;
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}
