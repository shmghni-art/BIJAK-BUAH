import type { FruitCategoryId } from "../data/fruits";

const DB_NAME = "50-jenis-buah-offline-db";
const DB_VERSION = 1;
const STORE_GAME_PROGRESS = "gameProgress";

export const LEGACY_DISCOVERED_KEY = "50-jenis-buah-discovered-v1";
export const PROGRESS_LOCAL_KEY = "50-jenis-buah-progress-v1";

export interface SavedQuestionSnapshot {
  id: string;
  targetId: string;
  optionIds: string[];
  promptText: string;
}

export interface SavedQuizSession {
  roundId: number;
  questions: SavedQuestionSnapshot[];
  questionIndex: number;
  starsEarned: number;
  solvedFruitId: string | null;
  wrongAttempts: Record<string, boolean>;
}

export interface PersistedPlayerProgress {
  discoveredIds: string[];
  selectedCategory: FruitCategoryId;
  questionCount: 6 | 10 | 15;
  optionCount: 3 | 4;
  showFruitLabels: boolean;
  totalStarsEarned: number;
  completedRounds: number;
  activeSession: SavedQuizSession | null;
  updatedAt: number;
}

interface StoredProgressRecord extends PersistedPlayerProgress {
  id: "player-state";
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openOfflineDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || typeof indexedDB === "undefined") {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;

  dbPromise = new Promise<IDBDatabase | null>((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_GAME_PROGRESS)) {
          db.createObjectStore(STORE_GAME_PROGRESS, { keyPath: "id" });
        }
      };

      request.onsuccess = () => {
        resolve(request.result);
      };

      request.onerror = () => {
        resolve(null);
      };
    } catch {
      resolve(null);
    }
  });

  return dbPromise;
}

export function loadProgressSync(validFruitIds: Set<string>): PersistedPlayerProgress {
  const fallback: PersistedPlayerProgress = {
    discoveredIds: [],
    selectedCategory: "all",
    questionCount: 6,
    optionCount: 3,
    showFruitLabels: false,
    totalStarsEarned: 0,
    completedRounds: 0,
    activeSession: null,
    updatedAt: 0,
  };

  if (typeof window === "undefined") return fallback;

  const discovered = new Set<string>();

  // Preserve existing legacy discovered key without ever resetting player data
  try {
    const legacyRaw = window.localStorage.getItem(LEGACY_DISCOVERED_KEY);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw);
      if (Array.isArray(parsed)) {
        for (const id of parsed) {
          if (typeof id === "string" && validFruitIds.has(id)) {
            discovered.add(id);
          }
        }
      }
    }
  } catch {
    // Ignore malformed storage
  }

  try {
    const raw = window.localStorage.getItem(PROGRESS_LOCAL_KEY);
    if (!raw) {
      return { ...fallback, discoveredIds: Array.from(discovered) };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedPlayerProgress>;
    if (Array.isArray(parsed.discoveredIds)) {
      for (const id of parsed.discoveredIds) {
        if (typeof id === "string" && validFruitIds.has(id)) {
          discovered.add(id);
        }
      }
    }

    const validCategories: FruitCategoryId[] = [
      "all",
      "popular",
      "dusun",
      "nusantara",
      "limau",
      "pasaran",
    ];
    const selectedCategory =
      parsed.selectedCategory && validCategories.includes(parsed.selectedCategory)
        ? parsed.selectedCategory
        : "all";
    const questionCount: 6 | 10 | 15 =
      parsed.questionCount === 10 || parsed.questionCount === 15
        ? parsed.questionCount
        : 6;
    const optionCount: 3 | 4 = parsed.optionCount === 4 ? 4 : 3;

    return {
      discoveredIds: Array.from(discovered),
      selectedCategory,
      questionCount,
      optionCount,
      showFruitLabels: Boolean(parsed.showFruitLabels),
      totalStarsEarned:
        typeof parsed.totalStarsEarned === "number" && parsed.totalStarsEarned >= 0
          ? parsed.totalStarsEarned
          : 0,
      completedRounds:
        typeof parsed.completedRounds === "number" && parsed.completedRounds >= 0
          ? parsed.completedRounds
          : 0,
      activeSession: parsed.activeSession ?? null,
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0,
    };
  } catch {
    return { ...fallback, discoveredIds: Array.from(discovered) };
  }
}

export async function loadProgressFromDb(): Promise<PersistedPlayerProgress | null> {
  const db = await openOfflineDb();
  if (!db) return null;

  return new Promise<PersistedPlayerProgress | null>((resolve) => {
    try {
      const tx = db.transaction(STORE_GAME_PROGRESS, "readonly");
      const store = tx.objectStore(STORE_GAME_PROGRESS);
      const req = store.get("player-state");
      req.onsuccess = () => {
        const rec = req.result as StoredProgressRecord | undefined;
        if (!rec) {
          resolve(null);
          return;
        }
        const { id: _id, ...rest } = rec;
        resolve(rest);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveProgressEverywhere(
  progress: PersistedPlayerProgress
): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      // Keep legacy discovered key in sync so existing data format stays intact
      window.localStorage.setItem(
        LEGACY_DISCOVERED_KEY,
        JSON.stringify(progress.discoveredIds)
      );
      window.localStorage.setItem(PROGRESS_LOCAL_KEY, JSON.stringify(progress));
    } catch {
      // Ignore quota / private browsing
    }
  }

  const db = await openOfflineDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_GAME_PROGRESS, "readwrite");
      const store = tx.objectStore(STORE_GAME_PROGRESS);
      const record: StoredProgressRecord = {
        id: "player-state",
        ...progress,
      };
      store.put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}
