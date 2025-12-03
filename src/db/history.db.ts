import Dexie from 'dexie';
import type { Table } from 'dexie';

export interface HistoryEntry {
  id?: number;
  method: string;
  url: string;
  headers?: Record<string, string>;
  body?: string | null;
  timestamp: number;
}

export class HistoryDB extends Dexie {
  history!: Table<HistoryEntry, number>;

  constructor() {
    super('PostmanLiteDB');
    this.version(1).stores({ history: '++id, url, method, timestamp' });
  }
}

export const db = new HistoryDB();
