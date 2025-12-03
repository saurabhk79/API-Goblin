import { create } from 'zustand';
// import { devtools } from 'zustand/middleware';
import { db } from '../db/history.db';
import type { HistoryEntry } from '../db/history.db';

type HistoryState = {
  entries: HistoryEntry[];
  load: () => Promise<void>;
  add: (entry: Omit<HistoryEntry, 'id'>) => Promise<number>;
  remove: (id: number) => Promise<void>;
  clear: () => Promise<void>;
};

export const useHistoryStore = create<HistoryState>((set) => ({
  entries: [],
  load: async () => {
    const all = await db.history
      .orderBy('timestamp')
      .reverse()
      .limit(200)
      .toArray();
    set({ entries: all });
  },
  add: async (entry) => {
    const id = await db.history.add(entry as HistoryEntry);
    const all = await db.history
      .orderBy('timestamp')
      .reverse()
      .limit(200)
      .toArray();
    set({ entries: all });
    return id;
  },
  remove: async (id) => {
    await db.history.delete(id);
    const all = await db.history
      .orderBy('timestamp')
      .reverse()
      .limit(200)
      .toArray();
    set({ entries: all });
  },
  clear: async () => {
    await db.history.clear();
    set({ entries: [] });
  },
}));
