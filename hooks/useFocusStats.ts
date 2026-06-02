import * as React from 'react';
import { storage } from '@/lib/storage';

const STORAGE_KEY = 'focus:stats:v1';

type FocusStats = {
  totalSessions: number;
  totalFocusMinutes: number;
  lastSessionAt: string | null;
};

const INITIAL_STATS: FocusStats = {
  totalSessions: 0,
  totalFocusMinutes: 0,
  lastSessionAt: null,
};

function loadInitial(): FocusStats {
  try {
    const stored = storage.getString(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as FocusStats;
    }
  } catch {
    // Corrupt JSON — start fresh.
  }
  return INITIAL_STATS;
}

export function useFocusStats() {
  const [stats, setStats] = React.useState<FocusStats>(loadInitial);

  React.useEffect(() => {
    try {
      storage.set(STORAGE_KEY, JSON.stringify(stats));
    } catch {
      // ignore
    }
  }, [stats]);

  const recordSession = React.useCallback((minutes: number) => {
    setStats((previous) => ({
      totalSessions: previous.totalSessions + 1,
      totalFocusMinutes: previous.totalFocusMinutes + minutes,
      lastSessionAt: new Date().toISOString(),
    }));
  }, []);

  const resetStats = React.useCallback(() => {
    setStats(INITIAL_STATS);
  }, []);

  return { stats, recordSession, resetStats };
}
