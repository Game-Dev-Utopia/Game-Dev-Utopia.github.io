// Discord login helpers. The backend (GDU-Club-Website-BE) owns the whole OAuth flow:
//   GET  {API_BASE}/api/auth/login                    -> redirects to Discord
//   GET  {API_BASE}/api/auth/register?code=...        -> sets the `uid` cookie, redirects back here
//   GET  {API_BASE}/api/auth/discord/getUserData      -> { displayText, buttonText }
//   GET  {API_BASE}/api/auth/discord/addToGuild       -> adds the user to the GDU Discord server
//   GET  {API_BASE}/api/auth/logout                   -> clears the cookie, redirects back here
// The site only reads the `uid` cookie: JSON { token, username, avatar }.

export const API_BASE = (process.env.NEXT_PUBLIC_BASE_URL || "https://api.gamedevutopia.in").replace(/\/$/, "");

export const loginUrl = `${API_BASE}/api/auth/login`;
export const logoutUrl = `${API_BASE}/api/auth/logout`;

const COOKIE = "uid";

function rawCookie() {
  if (typeof document === "undefined") return null;
  const hit = document.cookie.split("; ").find((c) => c.startsWith(`${COOKIE}=`));
  if (!hit) return null;
  const value = hit.slice(COOKIE.length + 1);
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** { token, username, avatar } when signed in, otherwise null. */
export function readSession() {
  const raw = rawCookie();
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    return data && data.token ? data : null;
  } catch {
    return null;
  }
}

/** Best-effort local cookie clear; the backend's /logout clears the real one. */
export function clearSessionCookie() {
  const past = "Thu, 01 Jan 1970 00:00:00 GMT";
  document.cookie = `${COOKIE}=; expires=${past}; path=/`;
}

// The backend reads { token } from the `User-Id` header. Send only the token so
// the header stays plain ASCII (display names can contain emoji).
function authHeaders(session) {
  return { "User-Id": JSON.stringify({ token: session.token }) };
}

async function call(path, session) {
  const res = await fetch(`${API_BASE}${path}`, { headers: authHeaders(session), credentials: "include" });
  if (!res.ok) throw new Error(`${path} failed (${res.status})`);
  return res.json();
}

/** { displayText, buttonText: "Join Server" | "Close" } */
export const getUserData = (session) => call("/api/auth/discord/getUserData", session);

/** Resolves true when the backend reports the user was added to the server. */
export async function addToGuild(session) {
  const data = await call("/api/auth/discord/addToGuild", session);
  return data.message === "User added to guild successfully";
}
