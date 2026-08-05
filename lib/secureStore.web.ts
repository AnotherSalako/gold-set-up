/**
 * Web fallback — browsers have no Keychain/Keystore equivalent, so this
 * is plain localStorage. That is a REAL, deliberate security downgrade
 * versus native: anything readable by this app's own JS on this origin
 * (including a browser extension or an XSS bug) can read these values.
 * The AES-256-GCM encryption key and session token both pass through
 * this on web, so a browser deployment trades hardware-backed key
 * storage for "as secure as the browser tab." Treat the web build as a
 * lower-trust surface than the native app — fine for a demo or an
 * internal, already-trusted network, not a substitute for the native
 * app's actual security posture.
 */
export async function getItemAsync(key: string): Promise<string | null> {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export async function setItemAsync(key: string, value: string): Promise<void> {
  window.localStorage.setItem(key, value);
}

export async function deleteItemAsync(key: string): Promise<void> {
  window.localStorage.removeItem(key);
}
