import AsyncStorage from '@react-native-async-storage/async-storage';
import { StateStorage } from 'zustand/middleware';

const memCache: Record<string, string> = {};

export const zustandStorage: StateStorage = {
  setItem: async (name: string, value: string): Promise<void> => {
    memCache[name] = value;
    await AsyncStorage.setItem(name, value);
  },
  getItem: async (name: string): Promise<string | null> => {
    if (memCache[name] !== undefined) return memCache[name];
    const value = await AsyncStorage.getItem(name);
    if (value !== null) memCache[name] = value;
    return value;
  },
  removeItem: async (name: string): Promise<void> => {
    delete memCache[name];
    await AsyncStorage.removeItem(name);
  },
};

export const mmkvStorage = {
  set: async (key: string, value: unknown): Promise<void> => {
    try {
      const serialized = typeof value === 'object' ? JSON.stringify(value) : String(value);
      memCache[key] = serialized;
      await AsyncStorage.setItem(key, serialized);
    } catch {
      delete memCache[key];
    }
  },

  get: async <T>(key: string): Promise<T | null> => {
    try {
      const cached = memCache[key];
      const raw = cached ?? (await AsyncStorage.getItem(key));
      if (!raw) return null;
      if (raw !== cached) memCache[key] = raw;

      try {
        return JSON.parse(raw) as T;
      } catch {
        return raw as T;
      }
    } catch {
      return null;
    }
  },

  getSync: <T>(key: string): T | null => {
    try {
      const raw = memCache[key];
      if (!raw) return null;

      try {
        return JSON.parse(raw) as T;
      } catch {
        return raw as T;
      }
    } catch {
      return null;
    }
  },

  delete: async (key: string): Promise<void> => {
    try {
      delete memCache[key];
      await AsyncStorage.removeItem(key);
    } catch {
      delete memCache[key];
    }
  },

  clearAll: async (): Promise<void> => {
    try {
      Object.keys(memCache).forEach((key) => delete memCache[key]);
      await AsyncStorage.clear();
    } catch {
      Object.keys(memCache).forEach((key) => delete memCache[key]);
    }
  },
};

export const mmkv = mmkvStorage;
