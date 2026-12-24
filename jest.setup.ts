import { expect, jest } from '@jest/globals';
import * as matchers from '@testing-library/react-native/matchers';

expect.extend(matchers as unknown as Parameters<typeof expect.extend>[0]);

jest.mock('react-native-reanimated', () => ({
  ...jest.requireActual<Record<string, unknown>>(
    'react-native-reanimated/mock',
  ),
  useReducedMotion: jest.fn(() => false),
}));
jest.mock('react-native-worklets', () =>
  jest.requireActual('react-native-worklets/src/mock'),
);

jest.mock('react-native-mmkv', () => {
  const stores: Record<string, Record<string, string | number | boolean>> = {};

  function getStore(id: string) {
    if (!stores[id]) {
      stores[id] = {};
    }
    return stores[id];
  }

  return {
    createMMKV: (config?: { id?: string }) => {
      const id = config?.id ?? 'mmkv.default';
      return {
        get id() {
          return id;
        },
        set: (key: string, value: string | number | boolean) => {
          getStore(id)[key] = value;
        },
        getString: (key: string) => {
          const v = getStore(id)[key];
          return typeof v === 'string' ? v : undefined;
        },
        getNumber: (key: string) => {
          const v = getStore(id)[key];
          return typeof v === 'number' ? v : undefined;
        },
        getBoolean: (key: string) => {
          const v = getStore(id)[key];
          return typeof v === 'boolean' ? v : undefined;
        },
        contains: (key: string) => key in getStore(id),
        remove: (key: string) => key in getStore(id),
        getAllKeys: () => Object.keys(getStore(id)),
        clearAll: () => {
          const store = getStore(id);
          for (const k of Object.keys(store)) delete store[k];
        },
      };
    },
    deleteMMKV: (id?: string) => {
      const target = id ?? 'mmkv.default';
      if (stores[target]) {
        delete stores[target];
        return true;
      }
      return false;
    },
    existsMMKV: (id?: string) => Boolean(stores[id ?? 'mmkv.default']),
  };
});

