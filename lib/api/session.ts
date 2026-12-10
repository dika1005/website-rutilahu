type SessionSnapshot = { token: string | null; scope: number };
const storageKey = "rutilahu.access-token";
const serverSnapshot: SessionSnapshot = { token: null, scope: 0 };
let snapshot = serverSnapshot;
let initialized = false;
const listeners = new Set<() => void>();

function persist(token: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (token) window.sessionStorage.setItem(storageKey, token);
    else window.sessionStorage.removeItem(storageKey);
  } catch { /* Sesi tetap bekerja di memori saat penyimpanan browser diblokir. */ }
}

export const sessionStore = {
  getSnapshot(): SessionSnapshot {
    if (!initialized && typeof window !== "undefined") {
      initialized = true;
      try { snapshot = { token: window.sessionStorage.getItem(storageKey), scope: snapshot.scope + 1 }; }
      catch { snapshot = { ...snapshot, scope: snapshot.scope + 1 }; }
    }
    return snapshot;
  },
  getServerSnapshot: () => serverSnapshot,
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  },
  setToken(token: string) {
    if (typeof window === "undefined") throw new Error("Sesi hanya boleh diubah di browser.");
    initialized = true;
    snapshot = { token, scope: snapshot.scope + 1 };
    persist(token);
    listeners.forEach(listener => listener());
  },
  clear(expectedToken?: string) {
    if (typeof window === "undefined") return;
    if (expectedToken && this.getSnapshot().token !== expectedToken) return;
    initialized = true;
    snapshot = { token: null, scope: snapshot.scope + 1 };
    persist(null);
    listeners.forEach(listener => listener());
  },
};
