/**
 * Secure PBKDF2 Salting & Hashing Authentication for Admin Portal
 * Uses Web Crypto API (SubtleCrypto) with SHA-256 & 100,000 iterations.
 */

// Default Salt (Hex)
const STORED_SALT = "a1b2c3d4e5f60718293a4b5c6d7e8f90";

// Precomputed PBKDF2-SHA256 hash (100,000 iterations) with STORED_SALT
// Replace with a server-side admin auth mechanism before production use.
const STORED_HASH = "15978504a78dd81f24eeca3d07c2f5944cfca259a7f097f95dd11c06313baafb";

const SESSION_KEY = "annapoorna_admin_session_token";

function hexToBytes(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
  }
  return bytes;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function hashPasswordWithSalt(
  password: string,
  saltHex: string = STORED_SALT,
): Promise<string> {
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);
  const saltBuffer = hexToBytes(saltHex);

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    passwordBuffer,
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: saltBuffer.buffer as ArrayBuffer,
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    256,
  );

  return bytesToHex(new Uint8Array(derivedBits));
}

export async function verifyAdminPassword(password: string): Promise<boolean> {
  try {
    const computedHash = await hashPasswordWithSalt(password, STORED_SALT);
    // Timing-safe character comparison
    if (computedHash.length !== STORED_HASH.length) return false;
    let match = true;
    for (let i = 0; i < computedHash.length; i++) {
      if (computedHash[i] !== STORED_HASH[i]) {
        match = false;
      }
    }
    return match;
  } catch (err) {
    console.error("Password verification error:", err);
    return false;
  }
}

export function setAdminSession(token: string): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(SESSION_KEY, token);
  } catch {}
}

export function isAdminAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const token = sessionStorage.getItem(SESSION_KEY);
    return !!token && token.length > 20;
  } catch {
    return false;
  }
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {}
}
