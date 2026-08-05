import * as SecureStore from 'expo-secure-store';

/**
 * Native implementation — backed by iOS Keychain / Android Keystore.
 * See secureStore.web.ts for the browser counterpart; Metro picks
 * whichever file matches the target platform automatically.
 */
export async function getItemAsync(key: string): Promise<string | null> {
  return SecureStore.getItemAsync(key);
}

export async function setItemAsync(key: string, value: string, strict = false): Promise<void> {
  await SecureStore.setItemAsync(key, value, strict ? { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY } : {});
}

export async function deleteItemAsync(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(key);
}
