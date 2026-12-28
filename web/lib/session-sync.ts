"use client";

// Serialize changes so that a delayed refresh cannot overwrite a later logout.
let pending = Promise.resolve(true);
let lastToken: string | null | undefined;

export function syncServerSession(token: string | null, force = false) {
  pending = pending.then(async () => {
    if (!force && lastToken === token) return true;
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST", cache: "no-store", keepalive: true,
        headers: { "x-gcnote-session": "sync", ...(token ? { Authorization: "Bearer " + token } : {}) },
      });
      if (res.ok) lastToken = token;
      return res.ok;
    } catch { return false; }
  });
  return pending;
}
