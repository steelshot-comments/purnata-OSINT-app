export interface AuthUser {
  user_id: number;
  username: string;
  email?: string;
  access_token: string;
  refresh_token?: string;
  expires_at?: number;
}

const STORAGE_KEY = "auth_user";
const DEFAULT_SESSION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function getCurrentUser(): AuthUser | null {
  if (typeof localStorage === "undefined") return null;
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed?.user_id !== "number" || typeof parsed?.username !== "string") {
      return null;
    }
    if (typeof parsed.expires_at === "number" && Date.now() > parsed.expires_at) {
      clearCurrentUser();
      return null;
    }
    return parsed as AuthUser;
  } catch {
    return null;
  }
}

export function setCurrentUser(user: AuthUser, ttlMs: number = DEFAULT_SESSION_MS): void {
  const session: AuthUser = {
    ...user,
    expires_at: user.expires_at ?? Date.now() + ttlMs,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  localStorage.setItem("session_token", session.access_token);
}

export function clearCurrentUser(): void {
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem("session_token");
}
