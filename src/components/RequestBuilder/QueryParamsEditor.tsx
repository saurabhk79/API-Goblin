// [REFACTOR]
import React from 'react';
import { Button, Input, Space } from 'antd';
import { useTabStore } from '../../store/tabStore';

export default function QueryParamsEditor({ tabId }: { tabId: string }) {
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

  const params = React.useMemo(() => {
    try {
      const u = new URL(tab.url);
      return Array.from(u.searchParams.entries());
    } catch (e) {
      return [];
    }
  }, [tab.url]);

  const updateParam = (idx: number, key: string, value: string) => {
    try {
      const u = new URL(tab.url);
      const entries = Array.from(u.searchParams.entries());
      entries[idx] = [key, value];
      const q = new URLSearchParams(entries);
      u.search = q.toString();
      updateTab(tabId, { url: u.toString() });
    } catch (e) {
      // fallback: cannot parse url - don't attempt
    }
  };

  const addParam = () => {
    try {
      const u = new URL(tab.url || 'http://example.com');
      u.searchParams.append('key', 'value');
      updateTab(tabId, { url: u.toString() });
    } catch (e) {
      updateTab(tabId, {
        url: tab.url + (tab.url.includes('?') ? '&' : '?') + 'key=value',
      });
    }
  };

  const removeParam = (key: string) => {
    try {
      const u = new URL(tab.url);
      u.searchParams.delete(key);
      updateTab(tabId, { url: u.toString() });
    } catch (e) {}
  };

  if (!params.length) return <div style={{ padding: 8 }}>No query params</div>;

  return (
    <div style={{ padding: 8 }}>
      {params.map(([k, v], i) => (
        <Space key={i} style={{ display: 'flex', marginBottom: 8 }}>
          <Input
            style={{ width: 160 }}
            value={k}
            onChange={(e) => updateParam(i, e.target.value, v)}
          />
          <Input
            style={{ width: 240 }}
            value={v}
            onChange={(e) => updateParam(i, k, e.target.value)}
          />
          <Button danger onClick={() => removeParam(k)}>
            Remove
          </Button>
        </Space>
      ))}
      <Button type="dashed" onClick={addParam}>
        + Add param
      </Button>
    </div>
  );
}
