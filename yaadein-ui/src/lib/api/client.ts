import { createBrowserClient } from '@supabase/ssr';
import { env } from '@/env';

export class ApiError extends Error {
  constructor(public message: string, public status: number, public data?: unknown) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  skipAuth?: boolean;
  redirectOnUnauthorized?: boolean;
}

async function getAuthHeader(): Promise<HeadersInit> {
  if (typeof window === 'undefined') {
    return {};
  }
  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.access_token) {
    return { Authorization: `Bearer ${session.access_token}` };
  }
  return {};
}

function isFormData(value: unknown): value is FormData {
  return typeof FormData !== 'undefined' && value instanceof FormData;
}

async function fetchApi<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { params, headers, skipAuth, redirectOnUnauthorized = !skipAuth, body, ...init } = options;
  
  const baseUrl = env.NEXT_PUBLIC_API_BASE_URL;
  const url = new URL(path, baseUrl);
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  const authHeader = skipAuth ? {} : await getAuthHeader();
  const finalHeaders = new Headers(headers);

  if (!skipAuth) {
    Object.entries(authHeader).forEach(([key, value]) => {
      if (value) {
        finalHeaders.set(key, String(value));
      }
    });
  }

  if (!isFormData(body) && !finalHeaders.has('Content-Type')) {
    finalHeaders.set('Content-Type', 'application/json');
  }

  try {
    const response = await fetch(url.toString(), {
      ...init,
      body,
      headers: finalHeaders,
    });

    if (response.status === 401) {
      if (redirectOnUnauthorized && typeof window !== 'undefined') {
        window.location.href = '/login';
      }
      throw new ApiError('Unauthorized', 401);
    }

    if (!response.ok) {
      const errorText = await response.text();
      let errorData: any;
      try {
        errorData = errorText ? JSON.parse(errorText) : undefined;
      } catch {
        errorData = errorText;
      }
      // FastAPI reports errors as { detail: string } (or a list for validation errors).
      let detail: string | undefined;
      if (typeof errorData?.detail === 'string') {
        detail = errorData.detail;
      } else if (Array.isArray(errorData?.detail)) {
        detail = errorData.detail
          .map((err: any) => (typeof err === 'object' && err?.msg ? err.msg : String(err)))
          .join(', ');
      }
      throw new ApiError(
        detail || errorData?.message || response.statusText || 'API request failed',
        response.status,
        errorData
      );
    }

    // Handle empty responses (e.g., 204 No Content)
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return {} as T;
    }

    const responseText = await response.text();
    if (!responseText) {
      return {} as T;
    }

    try {
      return JSON.parse(responseText) as T;
    } catch {
      return responseText as unknown as T;
    }
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      error instanceof Error ? error.message : 'Network error',
      0
    );
  }
}

function prepareBody(data: unknown): BodyInit | undefined {
  if (data === undefined || data === null) {
    return undefined;
  }

  if (isFormData(data)) {
    return data;
  }

  return JSON.stringify(data);
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => fetchApi<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, data?: unknown, options?: RequestOptions) =>
    fetchApi<T>(path, { ...options, method: 'POST', body: prepareBody(data) }),
  put: <T>(path: string, data?: unknown, options?: RequestOptions) =>
    fetchApi<T>(path, { ...options, method: 'PUT', body: prepareBody(data) }),
  patch: <T>(path: string, data?: unknown, options?: RequestOptions) =>
    fetchApi<T>(path, { ...options, method: 'PATCH', body: prepareBody(data) }),
  delete: <T>(path: string, options?: RequestOptions) => fetchApi<T>(path, { ...options, method: 'DELETE' }),
};
