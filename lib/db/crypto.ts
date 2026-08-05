import * as SecureStore from '../secureStore';
import * as Crypto from 'expo-crypto';
import { gcm } from '@noble/ciphers/aes.js';
import { bytesToHex, hexToBytes, utf8ToBytes, bytesToUtf8 } from '@noble/ciphers/utils.js';

/**
 * Field-level AES-256-GCM for sensitive text columns (customer ID notes,
 * transaction notes, audit before/after payloads). The key lives only in
 * the OS keychain/keystore via expo-secure-store — never in the SQLite
 * file, never in a log, never in an export. GCM's auth tag means a
 * tampered ciphertext fails to decrypt rather than silently returning
 * corrupted plaintext.
 *
 * Stored format: "gcmv1:<12-byte nonce hex>:<ciphertext+tag hex>"
 * Anything not carrying that prefix is treated as legacy/plain text on
 * read, so pre-encryption rows never crash the app.
 */

const KEY_STORE_KEY = 'gt_field_encryption_key_v1';
const PREFIX = 'gcmv1';

let cachedKey: Uint8Array | null = null;

async function getKey(): Promise<Uint8Array> {
  if (cachedKey) return cachedKey;
  let stored = await SecureStore.getItemAsync(KEY_STORE_KEY);
  if (!stored) {
    const fresh = await Crypto.getRandomBytesAsync(32); // AES-256 key
    stored = bytesToHex(fresh);
    await SecureStore.setItemAsync(KEY_STORE_KEY, stored, true);
  }
  cachedKey = hexToBytes(stored);
  return cachedKey;
}

export async function encryptField(plaintext: string | null | undefined): Promise<string> {
  if (!plaintext) return '';
  const key = await getKey();
  const nonce = await Crypto.getRandomBytesAsync(12); // GCM standard nonce size
  const ciphertext = gcm(key, nonce).encrypt(utf8ToBytes(plaintext));
  return `${PREFIX}:${bytesToHex(nonce)}:${bytesToHex(ciphertext)}`;
}

export async function decryptField(stored: string | null | undefined): Promise<string> {
  if (!stored) return '';
  if (!stored.startsWith(`${PREFIX}:`)) return stored; // legacy/plaintext row
  const parts = stored.split(':');
  if (parts.length !== 3) return stored;
  const [, nonceHex, cipherHex] = parts;
  try {
    const key = await getKey();
    const plaintext = gcm(key, hexToBytes(nonceHex)).decrypt(hexToBytes(cipherHex));
    return bytesToUtf8(plaintext);
  } catch {
    return '[unreadable — tampered or wrong device key]';
  }
}

export async function decryptMany(values: (string | null | undefined)[]): Promise<string[]> {
  return Promise.all(values.map(decryptField));
}
