import { getTokenFromClient } from "./get-token-client";

// Every call to the Express API goes through this one function.
// It:
//   1. asks Better Auth for a short-lived JWT
//   2. adds "Authorization: Bearer <jwt>"
//   3. calls the Express server
//   4. turns error responses into a readable Error

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiFetch(path, options = {}) {
  const token = await getTokenFromClient();

  const headers = { ...(options.headers || {}) };

  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      "We could not reach the MediBook server. Please check your connection and try again.",
      0,
    );
  }

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}.`,
      response.status,
    );
  }

  return data;
}

// Public (no sign-in needed) requests, e.g. the doctors directory.
export async function publicFetch(path) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  } catch {
    throw new ApiError(
      "We could not reach the MediBook server. Please check your connection and try again.",
      0,
    );
  }

  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}.`,
      response.status,
    );
  }

  return data;
}

// Turns { search: "heart", page: 2, empty: "" } into "?search=heart&page=2"
export function buildQuery(params = {}) {
  const query = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "" || value === "all") {
      return;
    }
    query.set(key, String(value));
  });

  const text = query.toString();
  return text ? `?${text}` : "";
}
