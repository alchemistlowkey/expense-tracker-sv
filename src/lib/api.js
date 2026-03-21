import { PUBLIC_API_URL } from "$env/static/public";

const BASE = PUBLIC_API_URL ?? "https://localhost:5001";

// ── Token helpers ──────────────────────────────────────────────
export function getTokens() {
  if (typeof localStorage === "undefined") return null;
  const raw = localStorage.getItem("auth");
  return raw ? JSON.parse(raw) : null;
}

export function saveTokens(tokens) {
  localStorage.setItem("auth", JSON.stringify(tokens));
}

export function clearTokens() {
  localStorage.removeItem("auth");
}

// ── Base fetch with auto-refresh ──────────────────────────────
async function apiFetch(path, options = {}) {
  const tokens = getTokens();
  const headers = {
    "Content-Type": "application/json",
    ...(tokens ? { Authorization: `Bearer ${tokens.accessToken}` } : {}),
    ...(options.headers ?? {}),
  };

  let res = await fetch(`${BASE}${path}`, { ...options, headers });

  // Attempt silent token refresh on 401
  if (res.status === 401 && tokens?.refreshToken) {
    const refreshed = await refreshTokens(tokens);
    if (refreshed) {
      headers.Authorization = `Bearer ${refreshed.accessToken}`;
      res = await fetch(`${BASE}${path}`, { ...options, headers });
    } else {
      clearTokens();
      window.location.href = "/login";
      return;
    }
  }

  if (!res.ok) {
    let message;
    try {
      const data = await res.json();
      // flatten validation errors like {"DuplicateEmail": ["..."]}
      message = Object.values(data).flat().join(", ");
    } catch {
      message = await res.text().catch(() => `Request failed: ${res.status}`);
    }
    throw new Error(message);
  }

  if (res.status === 204 || res.status === 201) {
    const text = await res.text();
    return text ? JSON.parse(text) : null;
  }
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────
export async function login(userName, password) {
  const data = await apiFetch("/api/authentication/login", {
    method: "POST",
    body: JSON.stringify({ userName, password }),
  });
  saveTokens(data);
  return data;
}

export async function register(payload) {
  return apiFetch("/api/authentication", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

async function refreshTokens(tokens) {
  try {
    const res = await fetch(`${BASE}/api/token/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(tokens),
    });
    if (res.ok) {
      const data = await res.json();
      saveTokens(data);
      return data;
    }
  } catch {
    /* fall through */
  }
  return null;
}

// ── Expenses ──────────────────────────────────────────────────
export const getExpenses = () => apiFetch("/api/expenses");
export const getExpense = (id) => apiFetch(`/api/expenses/${id}`);
export const createExpense = (body) =>
  apiFetch("/api/expenses", { method: "POST", body: JSON.stringify(body) });
export const updateExpense = (id, body) =>
  apiFetch(`/api/expenses/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
export const deleteExpense = (id) =>
  apiFetch(`/api/expenses/${id}`, { method: "DELETE" });
