/* cspell:words Firestore firestore Millis upserts */
import {
  collection,
  deleteField,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  writeBatch,
  type DocumentData,
  type Firestore,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import type { Habit } from '../types';

interface CloudMeta {
  xp: number;
  updatedAt: number;
  serverUpdatedAt?: number;
}

type SyncedHabit = Habit & { serverUpdatedAt?: number };

const SCHEMA_VERSION = 2;
const MAX_BATCH_SIZE = 450;

const isTimestamp = (value: unknown): value is Timestamp =>
  typeof value === 'object' && value !== null && typeof (value as Timestamp).toMillis === 'function';

const toMillis = (value: unknown): number | undefined => {
  if (typeof value === 'number') return value;
  if (isTimestamp(value)) return value.toMillis();
  return undefined;
};

const getUpdatedAt = (habit: SyncedHabit): number =>
  habit.serverUpdatedAt ?? habit.updatedAt ?? 0;

const normalizeHabitDoc = (data: DocumentData, id: string): SyncedHabit => {
  const completedDates = Array.isArray(data.completedDates) ? data.completedDates : [];
  const clientUpdatedAt = toMillis(data.clientUpdatedAt ?? data.updatedAt) ?? Date.now();
  const serverUpdatedAt = toMillis(data.serverUpdatedAt);

  return {
    id,
    name: typeof data.name === 'string' ? data.name : 'Untitled Habit',
    goal: Number(data.goal || 1),
    progress: Number(data.progress || 0),
    streak: Number(data.streak || 0),
    completedDates,
    createdAt: typeof data.createdAt === 'string' ? data.createdAt : new Date().toISOString(),
    lastProgressDate:
      typeof data.lastProgressDate === 'string' ? data.lastProgressDate : completedDates[0] || '',
    updatedAt: clientUpdatedAt,
    serverUpdatedAt,
    difficulty: data.difficulty,
    category: data.category,
  };
};

const buildBatches = (operations: Array<(batch: ReturnType<typeof writeBatch>) => void>) => {
  const chunks: Array<Array<(batch: ReturnType<typeof writeBatch>) => void>> = [];
  for (let i = 0; i < operations.length; i += MAX_BATCH_SIZE) {
    chunks.push(operations.slice(i, i + MAX_BATCH_SIZE));
  }
  return chunks;
};

const writeBatchChunks = async (
  db: Firestore,
  operations: Array<(batch: ReturnType<typeof writeBatch>) => void>,
): Promise<void> => {
  const chunks = buildBatches(operations);
  for (const chunk of chunks) {
    const batch = writeBatch(db);
    chunk.forEach((apply) => apply(batch));
    await batch.commit();
  }
};

export const mergeCloudHabits = (localHabits: Habit[], remoteHabits: Habit[]): Habit[] => {
  const merged = new Map<string, SyncedHabit>();

  const merge = (habit: SyncedHabit) => {
    const existing = merged.get(habit.id);
    if (!existing) {
      merged.set(habit.id, habit);
      return;
    }
    merged.set(habit.id, getUpdatedAt(habit) >= getUpdatedAt(existing) ? habit : existing);
  };

  localHabits.forEach((habit) => merge(habit as SyncedHabit));
  remoteHabits.forEach((habit) => merge(habit as SyncedHabit));

  return Array.from(merged.values());
};

export const getHabitsNeedingUpload = (localHabits: Habit[], remoteHabits: Habit[]): Habit[] => {
  const remoteMap = new Map(remoteHabits.map((habit) => [habit.id, habit as SyncedHabit]));

  return localHabits.filter((habit) => {
    const remote = remoteMap.get(habit.id);
    if (!remote) return true;
    return getUpdatedAt(habit as SyncedHabit) > getUpdatedAt(remote);
  });
};

export const listenToCloudHabits = (
  db: Firestore,
  userId: string,
  onHabits: (habits: Habit[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe => {
  const habitsRef = collection(db, 'users', userId, 'habits');
  const habitsQuery = query(habitsRef);

  return onSnapshot(
    habitsQuery,
    (snapshot) => {
      const habits = snapshot.docs.map((docSnap) => normalizeHabitDoc(docSnap.data(), docSnap.id));
      onHabits(habits);
    },
    (error) => {
      if (onError) onError(error as Error);
    },
  );
};

export const listenToUserMeta = (
  db: Firestore,
  userId: string,
  onMeta: (meta: CloudMeta | null) => void,
  onError?: (error: Error) => void,
): Unsubscribe => {
  const userRef = doc(db, 'users', userId);
  return onSnapshot(
    userRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onMeta(null);
        return;
      }
      const data = snapshot.data() as DocumentData;
      const meta = data.meta as CloudMeta | undefined;
      if (!meta) {
        onMeta(null);
        return;
      }
      onMeta({
        xp: Number(meta.xp || 0),
        updatedAt: Number(meta.updatedAt || 0),
        serverUpdatedAt: toMillis(meta.serverUpdatedAt),
      });
    },
    (error) => {
      if (onError) onError(error as Error);
    },
  );
};

export const saveCloudChanges = async (
  db: Firestore,
  userId: string,
  payload: {
    upserts: Habit[];
    deletes: string[];
    meta?: { xp: number; updatedAt: number };
  },
): Promise<void> => {
  const { upserts, deletes, meta } = payload;
  const operations: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];

  upserts.forEach((habit) => {
    const habitRef = doc(db, 'users', userId, 'habits', habit.id);
    operations.push((batch) =>
      batch.set(
        habitRef,
        {
          ...habit,
          updatedAt: habit.updatedAt ?? Date.now(),
          clientUpdatedAt: habit.updatedAt ?? Date.now(),
          serverUpdatedAt: serverTimestamp(),
        },
        { merge: true },
      ),
    );
  });

  deletes.forEach((id) => {
    const habitRef = doc(db, 'users', userId, 'habits', id);
    operations.push((batch) => batch.delete(habitRef));
  });

  if (meta) {
    const userRef = doc(db, 'users', userId);
    operations.push((batch) =>
      batch.set(
        userRef,
        {
          meta: {
            xp: meta.xp,
            updatedAt: meta.updatedAt,
            serverUpdatedAt: serverTimestamp(),
          },
          schemaVersion: SCHEMA_VERSION,
          updatedAt: meta.updatedAt,
          serverUpdatedAt: serverTimestamp(),
        },
        { merge: true },
      ),
    );
  }

  if (operations.length === 0) return;
  await writeBatchChunks(db, operations);
};

export const migrateLegacyCloudData = async (db: Firestore, userId: string): Promise<void> => {
  const userRef = doc(db, 'users', userId);
  const snapshot = await getDoc(userRef);
  if (!snapshot.exists()) return;

  const data = snapshot.data() as DocumentData;
  if (Number(data.schemaVersion || 0) >= SCHEMA_VERSION) return;

  const legacyHabits = Array.isArray(data.habits) ? (data.habits as Habit[]) : [];
  const legacyMeta = data.meta as CloudMeta | undefined;

  const operations: Array<(batch: ReturnType<typeof writeBatch>) => void> = [];

  legacyHabits.forEach((habit) => {
    const habitRef = doc(db, 'users', userId, 'habits', habit.id);
    operations.push((batch) =>
      batch.set(
        habitRef,
        {
          ...habit,
          updatedAt: habit.updatedAt ?? Date.now(),
          clientUpdatedAt: habit.updatedAt ?? Date.now(),
          serverUpdatedAt: serverTimestamp(),
        },
        { merge: true },
      ),
    );
  });

  operations.push((batch) =>
    batch.set(
      userRef,
      {
        meta: {
          xp: Number(legacyMeta?.xp || 0),
          updatedAt: Number(legacyMeta?.updatedAt || Date.now()),
          serverUpdatedAt: serverTimestamp(),
        },
        schemaVersion: SCHEMA_VERSION,
        legacyMigratedAt: serverTimestamp(),
        habits: deleteField(),
      },
      { merge: true },
    ),
  );

  if (operations.length > 0) {
    await writeBatchChunks(db, operations);
  }
};
