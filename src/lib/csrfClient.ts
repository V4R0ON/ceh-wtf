"use client";

let cachedToken: string | null = null;
let cachedAt = 0;

export async function getCsrfToken(forceRefresh = false): Promise<string> {
  const now = Date.now();
  if (!forceRefresh && cachedToken && now - cachedAt < 10 * 60 * 1000) {
    return cachedToken;
  }
  const res = await fetch("/api/auth/csrf", {
    method: "GET",
    cache: "no-store",
    credentials: "same-origin",
  });
  if (!res.ok) {
    throw new Error("Failed to obtain CSRF token");
  }
  const data = (await res.json()) as { csrfToken?: string };
  if (!data.csrfToken) {
    throw new Error("Missing CSRF token in response");
  }
  cachedToken = data.csrfToken;
  cachedAt = now;
  return cachedToken;
}

export async function csrfFetch(
  input: string,
  init: RequestInit = {}
): Promise<Response> {
  const token = await getCsrfToken();
  const headers = new Headers(init.headers);
  headers.set("x-csrf-token", token);
  let res = await fetch(input, {
    ...init,
    headers,
    credentials: "same-origin",
  });

  // If CSRF token expired between tab load and click, retry once with a fresh token
  if (res.status === 403) {
    const cloned = await res.clone().json().catch(() => null);
    if (cloned?.code === "CSRF_INVALID") {
      const fresh = await getCsrfToken(true);
      headers.set("x-csrf-token", fresh);
      res = await fetch(input, {
        ...init,
        headers,
        credentials: "same-origin",
      });
    }
  }

  return res;
}
