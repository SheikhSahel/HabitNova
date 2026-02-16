/* cspell:words uuidv Upserts upserts */
/**
 * Custom hook for managing habits state and persistence
 * Handles CRUD operations, streaks, XP tracking, and level progression
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAuth } from '../context/AuthContext';
import { getFirebase } from '../firebase';
import { calculateStreak, getLocalDateKey } from '../utils/streakCalculator';
import {
  getHabitsNeedingUpload,
  listenToCloudHabits,
  listenToUserMeta,
  mergeCloudHabits,
  migrateLegacyCloudData,
  saveCloudChanges,
} from '../utils/cloudSync';
import {
  HABITS_STORAGE_KEY,
  META_STORAGE_KEY,
  migrateLocalStorage,
} from '../utils/storageMigration';
import type { Habit, LevelData, HabitsContextValue, HabitSummary } from '../types';

// XP thresholds for each level (0-10)
const LEVEL_THRESHOLDS = [0, 120, 260, 430, 620, 820, 1040, 1280, 1540, 1820, 2120];

interface MetaData {
  xp: number;
}

interface NewHabitData {
  name: string;
  goal?: number;
}

/**
 * Calculates the player's current level based on accumulated XP
 * @param xp - Total XP accumulated
 * @returns Current level (1-10)
 */
const getLevelFromXp = (xp: number): number => {
  let level = 1;
  for (let index = 1; index < LEVEL_THRESHOLDS.length; index += 1) {
    if (xp >= LEVEL_THRESHOLDS[index]) {
      level = index + 1;
    }
  }
  return Math.min(level, 10);
};

/**
 * Normalizes habit data ensuring all required fields are present and correctly typed
 * Recalculates streaks and resets daily progress if needed
 * @param habit - The habit data to normalize
 * @param todayKey - Today's date key in YYYY-MM-DD format
 * @returns Normalized habit object
 */
const normalizeHabit = (habit: unknown, todayKey: string): Habit => {
  const raw = habit as Partial<Habit> & { completedDates?: string[] };
  const completedDates = Array.isArray(raw.completedDates) ? raw.completedDates : [];
  const lastProgressDate = typeof raw.lastProgressDate === 'string' ? raw.lastProgressDate : todayKey;
  const progress = lastProgressDate === todayKey ? Number(raw.progress || 0) : 0;
  const streak = calculateStreak(completedDates, todayKey);
  const updatedAt = Number(raw.updatedAt || Date.now());

  return {
    id: typeof raw.id === 'string' ? raw.id : uuidv4(),
    name: typeof raw.name === 'string' ? raw.name : 'Untitled Habit',
    goal: Number(raw.goal || 1),
    progress,
    streak,
    completedDates,
    lastProgressDate,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    updatedAt,
  };
};

/**
 * Custom hook for managing habits with persistence, streaks, and gamification
 * @returns Object containing habits array, actions, and status data
 */
export const useHabits = (): HabitsContextValue => {
  const [levelUpEvent, setLevelUpEvent] = useState<{ level: number } | null>(null);
  const { user, isEnabled } = useAuth();
  const [syncStatus, setSyncStatus] = useState<'disabled' | 'idle' | 'syncing' | 'error'>('disabled');
  const [isHydrated, setIsHydrated] = useState(false);
  const habitsRef = useRef<Habit[]>([]);
  const metaRef = useRef<MetaData>({ xp: 0 });
  const pendingUpsertsRef = useRef<Set<string>>(new Set());
  const pendingDeletesRef = useRef<Set<string>>(new Set());
  const metaDirtyRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);
  const initialSyncCompleteRef = useRef(false);


  // Initialize habits from localStorage
  const [habits, setHabits] = useState<Habit[]>(() => {
    if (typeof window === 'undefined') {
      return [];
    }

    migrateLocalStorage();

    const stored = window.localStorage.getItem(HABITS_STORAGE_KEY);
    if (!stored) {
      return [];
    }

    try {
      const parsed = JSON.parse(stored);
      const todayKey = getLocalDateKey();
      return Array.isArray(parsed)
        ? parsed.map((habit) => normalizeHabit(habit, todayKey))
        : [];
    } catch {
      console.error('Failed to parse stored habits');
      return [];
    }
  });

  // Persist habits to localStorage when they change
  useEffect(() => {
    window.localStorage.setItem(HABITS_STORAGE_KEY, JSON.stringify(habits));
  }, [habits]);

  // Initialize metadata (mainly XP tracking) from localStorage
  const [meta, setMeta] = useState<MetaData>(() => {
    if (typeof window === 'undefined') {
      return { xp: 0 };
    }

    migrateLocalStorage();

    const stored = window.localStorage.getItem(META_STORAGE_KEY);
    if (!stored) {
      return { xp: 0 };
    }

    try {
      const parsed = JSON.parse(stored);
      return { xp: Number(parsed.xp || 0) };
    } catch {
      console.error('Failed to parse stored metadata');
      return { xp: 0 };
    }
  });

  // Persist metadata to localStorage when it changes
  useEffect(() => {
    window.localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  }, [meta]);

  useEffect(() => {
    habitsRef.current = habits;
  }, [habits]);

  useEffect(() => {
    metaRef.current = meta;
  }, [meta]);

  const flushSync = useCallback(async () => {
    if (!isEnabled || !user || !isHydrated) return;

    const firebase = await getFirebase();
    if (!firebase) {
      setSyncStatus('disabled');
      return;
    }

    const pendingUpserts = Array.from(pendingUpsertsRef.current);
    const pendingDeletes = Array.from(pendingDeletesRef.current);
    const shouldSyncMeta = metaDirtyRef.current;

    if (pendingUpserts.length === 0 && pendingDeletes.length === 0 && !shouldSyncMeta) {
      return;
    }

    const habitMap = new Map(habitsRef.current.map((habit) => [habit.id, habit]));
    const upserts = pendingUpserts
      .map((id) => habitMap.get(id))
      .filter((habit): habit is Habit => Boolean(habit));

    setSyncStatus('syncing');

    try {
      await saveCloudChanges(firebase.db, user.uid, {
        upserts,
        deletes: pendingDeletes,
        meta: shouldSyncMeta
          ? { xp: metaRef.current.xp, updatedAt: Date.now() }
          : undefined,
      });

      pendingUpsertsRef.current.clear();
      pendingDeletesRef.current.clear();
      metaDirtyRef.current = false;
      setSyncStatus('idle');
    } catch {
      setSyncStatus('error');
    }
  }, [isEnabled, user, isHydrated]);

  const scheduleSync = useCallback(() => {
    if (!isEnabled || !user || !isHydrated) return;
    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      flushSync();
    }, 800);
  }, [flushSync, isEnabled, user, isHydrated]);

  const queueHabitUpsert = useCallback(
    (id: string) => {
      pendingDeletesRef.current.delete(id);
      pendingUpsertsRef.current.add(id);
      scheduleSync();
    },
    [scheduleSync],
  );

  const queueHabitDelete = useCallback(
    (id: string) => {
      pendingUpsertsRef.current.delete(id);
      pendingDeletesRef.current.add(id);
      scheduleSync();
    },
    [scheduleSync],
  );

  const queueMetaSync = useCallback(() => {
    metaDirtyRef.current = true;
    scheduleSync();
  }, [scheduleSync]);

  useEffect(() => {
    let unsubscribeHabits: (() => void) | undefined;
    let unsubscribeMeta: (() => void) | undefined;

    const connectRealtime = async () => {
      initialSyncCompleteRef.current = false;
      if (!isEnabled) {
        setSyncStatus('disabled');
        setIsHydrated(true);
        return;
      }

      if (!user) {
        setSyncStatus('idle');
        setIsHydrated(true);
        return;
      }

      setSyncStatus('syncing');
      const firebase = await getFirebase();
      if (!firebase) {
        setSyncStatus('disabled');
        setIsHydrated(true);
        return;
      }

      try {
        await migrateLegacyCloudData(firebase.db, user.uid);
      } catch {
        setSyncStatus('error');
      }

      unsubscribeHabits = listenToCloudHabits(
        firebase.db,
        user.uid,
        (remoteHabits) => {
          setHabits((prev) => mergeCloudHabits(prev, remoteHabits));
          setIsHydrated(true);
          setSyncStatus('idle');

          if (!initialSyncCompleteRef.current) {
            initialSyncCompleteRef.current = true;
            const localHabits = habitsRef.current;
            const pending = getHabitsNeedingUpload(localHabits, remoteHabits);
            if (pending.length > 0) {
              pendingUpsertsRef.current = new Set(pending.map((habit) => habit.id));
              queueMetaSync();
              scheduleSync();
            }
          }
        },
        () => {
          setSyncStatus('error');
          setIsHydrated(true);
        },
      );

      unsubscribeMeta = listenToUserMeta(
        firebase.db,
        user.uid,
        (remoteMeta) => {
          if (!remoteMeta) return;
          setMeta((prev) => ({ xp: Math.max(prev.xp, remoteMeta.xp || 0) }));
        },
        () => {
          setSyncStatus('error');
        },
      );
    };

    connectRealtime();

    return () => {
      if (unsubscribeHabits) unsubscribeHabits();
      if (unsubscribeMeta) unsubscribeMeta();
    };
  }, [isEnabled, user, queueMetaSync, scheduleSync]);

  /**
   * Adds a new habit to the list
   * @param data - New habit data (name and optional goal)
   */
  const addHabit = useCallback((data: NewHabitData): void => {
    const todayKey = getLocalDateKey();
    const id = uuidv4();

    setHabits((prev: Habit[]) => [
      {
        id,
        name: data.name.trim(),
        goal: Number(data.goal || 1),
        progress: 0,
        streak: 0,
        completedDates: [],
        createdAt: new Date().toISOString(),
        lastProgressDate: todayKey,
        updatedAt: Date.now(),
      },
      ...prev,
    ]);
    queueHabitUpsert(id);
  }, [queueHabitUpsert]);

  /**
   * Deletes a habit by ID
   * @param id - The habit ID to delete
   */
  const deleteHabit = useCallback((id: string): void => {
    setHabits((prev: Habit[]) => prev.filter((habit: Habit) => habit.id !== id));
    queueHabitDelete(id);
  }, [queueHabitDelete]);

  /**
   * Completes one unit of progress on a habit
   * Awards XP when habit reaches its goal
   * Triggers level-up event if applicable
   * @param id - The habit ID to complete
   */
  const completeHabit = useCallback((id: string): boolean => {
    let reachedGoal = false;
    let xpGain = 0;

    setHabits((prev: Habit[]) =>
      prev.map((habit: Habit) => {
        if (habit.id !== id) {
          return habit;
        }

        const todayKey = getLocalDateKey();
        const lastProgressDate = habit.lastProgressDate || todayKey;
        const baseProgress = lastProgressDate === todayKey ? habit.progress : 0;
        const nextProgress = Math.min(baseProgress + 1, habit.goal);

        // Add to completed dates if reaching goal and not already completed
        const nextCompletedDates = habit.completedDates.includes(todayKey)
          ? habit.completedDates
          : nextProgress >= habit.goal
            ? [...habit.completedDates, todayKey]
            : habit.completedDates;

        if (nextProgress >= habit.goal) {
          reachedGoal = true;
        }

        // Award XP only once per day per habit
        if (baseProgress < habit.goal) {
          xpGain = 10 + Number(habit.goal || 1) * 2;
        }

        return {
          ...habit,
          progress: nextProgress,
          completedDates: nextCompletedDates,
          streak: calculateStreak(nextCompletedDates, todayKey),
          lastProgressDate: todayKey,
          updatedAt: Date.now(),
        };
      })
    );

    // Handle XP gain and level up
    if (xpGain > 0) {
      setMeta((prev: MetaData) => {
        const nextXp = prev.xp + xpGain;
        const nextLevel = getLevelFromXp(nextXp);
        const prevLevel = getLevelFromXp(prev.xp);

        // Trigger level up event if level increased
        if (nextLevel > prevLevel) {
          setLevelUpEvent({ level: nextLevel });
        }

        return { xp: nextXp };
      });
      queueMetaSync();
    }

    queueHabitUpsert(id);

    return reachedGoal;
  }, [queueHabitUpsert, queueMetaSync]);

  /**
   * Calculated summary statistics about habits
   */
  const summary: HabitSummary = useMemo(() => {
    const todayKey = getLocalDateKey();

    return {
      total: habits.length,
      completedToday: habits.filter((habit: Habit) =>
        habit.completedDates.includes(todayKey)
      ).length,
      longestStreak: habits.reduce(
        (max: number, habit: Habit) => Math.max(max, Number(habit.streak || 0)),
        0
      ),
    };
  }, [habits]);

  /**
   * Calculated level progression data
   */
  const levelData: LevelData = useMemo(() => {
    const xp = meta.xp || 0;
    const level = getLevelFromXp(xp);

    // Get current and next level thresholds
    const nextThresholdIndex = Math.min(level, 10);
    const nextThreshold = LEVEL_THRESHOLDS[nextThresholdIndex] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
    const currentThreshold = LEVEL_THRESHOLDS[level - 1] || 0;

    // Calculate progress within current level
    const progress = xp - currentThreshold;
    const span = Math.max(1, nextThreshold - currentThreshold);

    return {
      xp,
      level,
      xpToNext: Math.max(0, nextThreshold - xp),
      progressPct: Math.round((progress / span) * 100),
    };
  }, [meta.xp]);

  const replaceHabits = useCallback((nextHabits: Habit[]) => {
    const normalized = nextHabits.map((habit) => ({
      ...habit,
      updatedAt: habit.updatedAt || Date.now(),
    }));

    setHabits(normalized);
    pendingDeletesRef.current.clear();
    pendingUpsertsRef.current = new Set(normalized.map((habit) => habit.id));
    scheduleSync();
  }, [scheduleSync]);

  return {
    habits,
    addHabit,
    deleteHabit,
    completeHabit,
    replaceHabits,
    summary,
    levelData,
    levelUpEvent,
    clearLevelUpEvent: () => setLevelUpEvent(null),
    syncStatus,
  };
};
