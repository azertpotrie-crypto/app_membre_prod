import { apiUrl } from './api-config';
import { AuthExpiredError, emitAuthExpired } from './offline/authEvents';
import { getStoredToken } from './offline/sessionStore';

export interface AttendanceSession {
  id: string;
  title: string;
  session_date: string;
}

export interface AttendanceRecord {
  id: string;
  present: boolean;
  created_at: string;
  session: AttendanceSession | null;
}

export interface AttendanceConfirmation {
  success: true;
  session: { title: string; date: string };
  attendance: { present: true };
}

export async function authenticatedFetch(path: string, init: RequestInit = {}) {
  // Was `localStorage.getItem("authToken")` -- wrong on native, see the
  // comment on getStoredToken() in sessionStore.ts for why.
  const token = await getStoredToken();
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(apiUrl(path), { ...init, headers });
  } catch (networkError) {
    // A thrown TypeError here means the request never reached the server
    // (no connectivity) -- this must never be treated as a session expiry.
    throw networkError;
  }

  if (response.status === 401) {
    // The server explicitly rejected the token: it is genuinely
    // expired/invalid, as opposed to the request simply not going through.
    emitAuthExpired();
    throw new AuthExpiredError();
  }

  return response;
}

async function parseApiError(response: Response) {
  const body = await response.json().catch(() => null);
  throw new Error(body?.error || "حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.");
}

export async function fetchAttendance(): Promise<AttendanceRecord[]> {
  const response = await authenticatedFetch("/api/attendance");
  if (!response.ok) await parseApiError(response);
  return response.json();
}

export async function verifyAttendanceQr(token: string) {
  const response = await authenticatedFetch("/api/attendance/verify-qr", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
  if (!response.ok) await parseApiError(response);
  return response.json() as Promise<{ valid: true }>;
}

export async function confirmAttendancePin(token: string, pin: string): Promise<AttendanceConfirmation> {
  const response = await authenticatedFetch("/api/attendance/confirm-pin", {
    method: "POST",
    body: JSON.stringify({ token, pin }),
  });
  if (!response.ok) await parseApiError(response);
  return response.json();
}

// ========================================
// TYPE DEFINITIONS
// ========================================

export interface Session {
  id: string;
  title: string;
  date_time?: string;
  location?: string;
  target_audience?: string;
  objective?: string;
  methodology_original?: string;
  methodology_reformulated?: string;
  pdf_url?: string;
  created_at: string;
  updated_at: string;
}

