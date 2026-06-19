const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

const token = () => typeof window !== 'undefined' ? localStorage.getItem('token') : null;

async function req<T>(path: string, opts: RequestInit = {}): Promise<T> {
  const t = token();
  const res = await fetch(`${BASE}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(t ? { Authorization: `Bearer ${t}` } : {}),
      ...opts.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  get:    <T>(p: string)               => req<T>(p),
  post:   <T>(p: string, b: unknown)   => req<T>(p, { method: 'POST',   body: JSON.stringify(b) }),
  put:    <T>(p: string, b: unknown)   => req<T>(p, { method: 'PUT',    body: JSON.stringify(b) }),
  patch:  <T>(p: string, b?: unknown)  => req<T>(p, { method: 'PATCH',  body: b ? JSON.stringify(b) : undefined }),
  delete: <T>(p: string)               => req<T>(p, { method: 'DELETE' }),
};
