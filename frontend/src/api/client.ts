const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '';

const TOKEN_KEY = 'retinopathie_jwt';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

let onUnauthorized: (() => void) | null = null;

/** Appelé par AuthProvider : déconnexion + redirection si le JWT expire ou est invalide. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let detail = response.statusText;
    try {
      const errJson = (await response.json()) as { detail?: unknown };
      if (typeof errJson.detail === 'string') {
        detail = errJson.detail;
      }
    } catch {
      /* ignore */
    }
    const isAuthRoute = path.startsWith('/api/v1/auth/');
    if (response.status === 401 && !isAuthRoute) {
      clearToken();
      onUnauthorized?.();
    }
    throw new ApiError(response.status, detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    return (await response.json()) as T;
  }
  return (await response.blob()) as T;
}

export async function login(email: string, password: string): Promise<string> {
  const data = await apiRequest<{ access_token: string }>(
    '/api/v1/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
  );
  return data.access_token;
}

export async function fetchImageBlob(screeningId: number): Promise<string> {
  const blob = await apiRequest<Blob>(
    `/api/v1/screenings/${screeningId}/image`,
    {},
  );
  return URL.createObjectURL(blob);
}