const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

const SESSION_KEY = 'srbis_api_session';

export interface ApiSession {
  accessToken: string;
  user: {
    id: string;
    tenantId: string;
    branchId: string | null;
    email: string;
    fullName: string;
    role: string;
  };
}

export function getApiSession(): ApiSession | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ApiSession;
  } catch {
    return null;
  }
}

export function setApiSession(session: ApiSession | null): void {
  if (typeof window === 'undefined') return;
  if (!session) {
    window.localStorage.removeItem(SESSION_KEY);
  } else {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const session = getApiSession();
  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (session?.accessToken) {
    headers.set('Authorization', `Bearer ${session.accessToken}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const text = await res.text();
    let msg = `API error (${res.status})`;
    try {
      const parsed = JSON.parse(text) as { message?: string | string[] };
      if (Array.isArray(parsed.message)) msg = parsed.message.join(', ');
      else if (parsed.message) msg = parsed.message;
    } catch {
      if (text) msg = text;
    }
    throw new Error(msg);
  }

  return res.json() as Promise<T>;
}

export async function loginWithBackend(
  email: string,
  password: string,
  tenantSlug = 'kigali-fresh',
): Promise<ApiSession> {
  const data = await apiFetch<ApiSession>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ tenantSlug, email, password }),
  });
  setApiSession(data);
  return data;
}
