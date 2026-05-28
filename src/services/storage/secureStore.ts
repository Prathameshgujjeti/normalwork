import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const isWeb = Platform.OS === 'web';
const isServer = isWeb && typeof window === 'undefined';

/**
 * Save a sensitive key-value pair in SecureStore.
 */
export async function saveSecureItem(key: string, value: string): Promise<void> {
  if (isServer) return;
  try {
    if (isWeb) {
      localStorage.setItem(key, value);
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  } catch {
  }
}

/**
 * Retrieve a sensitive value from SecureStore.
 */
export async function getSecureItem(key: string): Promise<string | null> {
  if (isServer) return null;
  try {
    if (isWeb) {
      return localStorage.getItem(key);
    }
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

/**
 * Remove a sensitive value from SecureStore.
 */
export async function deleteSecureItem(key: string): Promise<void> {
  if (isServer) return;
  try {
    if (isWeb) {
      localStorage.removeItem(key);
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  } catch {
  }
}
