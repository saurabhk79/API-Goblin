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

const LS_PREFIX = 'postman-lite-tab-';

export const useTabStore = create<TabStore>((set, get) => ({
  tabs: {},

  initTab: (tabId) => {
    set((state) => {
      const existing = state.tabs[tabId];
      if (existing) return state;
      const savedUrl = localStorage.getItem(`${LS_PREFIX}${tabId}-url`) || '';
      const newTabs = {
        ...state.tabs,
        [tabId]: {
          method: 'GET',
          url: savedUrl || '',
          headers: [],
          body: '',
          formData: null,
        } as TabRequest,
      };
      return { tabs: newTabs };
    });
  },

  updateTab: (tabId, data) => {
    set((state) => {
      const base = state.tabs[tabId] || {
        method: 'GET',
        url: '',
        headers: [],
        body: '',
        formData: null,
      };
      const updated = { ...base, ...data };
      const newTabs = { ...state.tabs, [tabId]: updated };
      try {
        localStorage.setItem(`${LS_PREFIX}${tabId}-url`, updated.url || '');
      } catch (e: any) {
        console.log('failed to persist tab url', e);
      }
      return { tabs: newTabs };
    });
  },

  getTab: (tabId) => get().tabs[tabId],

  removeTab: (tabId) =>
    set((state) => {
      const t = { ...state.tabs };
      delete t[tabId];
      try {
        localStorage.removeItem(`${LS_PREFIX}${tabId}-url`);
      } catch (e) {
        console.log('Failed to remove tab url', e);
      }
      return { tabs: t };
    }),
}));
