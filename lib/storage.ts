import { createMMKV } from 'react-native-mmkv';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = createMMKV({ id: 'app-data' });

const MIGRATION_FLAG = '__migrated_from_async';
const ASYNC_KEYS = ['todos:v1', 'recipes:v1', 'focus:stats:v1'];

export async function migrateFromAsyncStorage(): Promise<void> {
  if (storage.getBoolean(MIGRATION_FLAG)) {
    return;
  }

  try {
    for (const key of ASYNC_KEYS) {
      if (storage.getString(key) !== undefined) {
        continue;
      }
      const legacy = await AsyncStorage.getItem(key);
      if (legacy !== null) {
        storage.set(key, legacy);
      }
    }
    storage.set(MIGRATION_FLAG, true);
  } catch {
    // Continue even if migration fails — app still works with empty state.
  }
}
