import AsyncStorage from '@react-native-async-storage/async-storage';
import { isExpoGo } from './env';
import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

// MMKV needs native code, so Expo Go falls back to AsyncStorage.

const mmkv = isExpoGo ? null : createMMKV();

/** Key/value storage for Zustand `persist`. Values are already-serialized strings. */
export const kvStorage: StateStorage = mmkv
  ? {
      getItem: (key) => mmkv.getString(key) ?? null,
      setItem: (key, value) => mmkv.set(key, value),
      removeItem: (key) => mmkv.remove(key),
    }
  : {
      getItem: (key) => AsyncStorage.getItem(key),
      setItem: (key, value) => AsyncStorage.setItem(key, value),
      removeItem: (key) => AsyncStorage.removeItem(key),
    };
