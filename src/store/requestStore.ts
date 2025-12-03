import { create } from 'zustand';

export type RequestState = {
  method: string;
  url: string;
  headers: { key: string; value: string }[];
  body: string;
  setMethod: (m: string) => void;
  setUrl: (u: string) => void;
  setHeaders: (h: { key: string; value: string }[]) => void;
  setBody: (b: string) => void;
  reset: () => void;
};

export const useRequestStore = create<RequestState>((set) => ({
  method: 'GET',
  url: '',
  headers: [],
  body: '',
  setMethod: (method) => set({ method }),
  setUrl: (url) => set({ url }),
  setHeaders: (headers) => set({ headers }),
  setBody: (body) => set({ body }),
  reset: () => set({ method: 'GET', url: '', headers: [], body: '' }),
}));
