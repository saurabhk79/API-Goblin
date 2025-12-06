// [REFACTOR]
import { useEffect, useRef } from 'react';
import { Input } from 'antd';
import { useTabStore } from '../../store/tabStore';

export default function UrlInput({ tabId }: { tabId: string }) {
  const tab = useTabStore(
    (s) =>
      s.tabs[tabId] || {
        method: 'GET',
        url: '',
        headers: [],
        body: '',
        formData: null,
      }
  );
  const updateTab = useTabStore((s) => s.updateTab);
  const ref = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <Input
      placeholder="https://api.example.com/users"
      value={tab.url}
      onChange={(e) => updateTab(tabId, { url: e.target.value })}
      ref={ref}
      allowClear
    />
  );
}
