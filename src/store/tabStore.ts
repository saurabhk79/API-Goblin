import { create } from 'zustand';

export type TabRequest = {
  method: string;
  url: string;
  headers: { key: string; value: string }[];
  body: string;
  formData: FormData | null;
};

type TabStore = {
  tabs: Record<string, TabRequest>;
  initTab: (tabId: string) => void;
  updateTab: (tabId: string, data: Partial<TabRequest>) => void;
  getTab: (tabId: string) => TabRequest | undefined;
  removeTab: (tabId: string) => void;
};

const LS_PREFIX = 'api-goblin-tab-';

const DEFAULT_TAB: TabRequest = {
  method: 'GET',
  url: '',
  headers: [],
  body: '',
  formData: null,
};

export const useTabStore = create<TabStore>((set, get) => ({
  tabs: {},

  initTab: (tabId) =>
    set((state) => {
      if (!tabId || state.tabs[tabId]) return state;

      let savedUrl = '';
      try {
        savedUrl = localStorage.getItem(`${LS_PREFIX}${tabId}-url`) || '';
      } catch {}

      return {
        tabs: {
          ...state.tabs,
          [tabId]: {
            ...DEFAULT_TAB,
            url: savedUrl,
          },
        },
      };
    }),

  updateTab: (tabId, data) =>
    set((state) => {
      if (!tabId) return state;

      const existing = state.tabs[tabId] ?? DEFAULT_TAB;
      const updated: TabRequest = { ...existing, ...data };

      try {
        localStorage.setItem(`${LS_PREFIX}${tabId}-url`, updated.url || '');
      } catch {}

      return {
        tabs: {
          ...state.tabs,
          [tabId]: updated,
        },
      };
    }),

  getTab: (tabId) => get().tabs[tabId],

  removeTab: (tabId) =>
    set((state) => {
      if (!state.tabs[tabId]) return state;

      const next = { ...state.tabs };
      delete next[tabId];

      try {
        localStorage.removeItem(`${LS_PREFIX}${tabId}-url`);
      } catch {}

      return { tabs: next };
    }),
}));
