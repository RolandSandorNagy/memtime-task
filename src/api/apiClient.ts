import { API_BASE_URL, API_KEY } from '../env';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Authorization': `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));

    const message =
      res.status === 429
        ? 'Rate limit exceeded (15 requests / 60s). Please wait a moment and try again.'
        : (errorBody.error || 'Something went wrong');

    throw new ApiError(res.status, message);
  }

  return res.json();
}
