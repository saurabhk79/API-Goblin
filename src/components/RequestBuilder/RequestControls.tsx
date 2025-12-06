// [REFACTOR] [FIX-INFINITE-LOOP]
import { useState, useEffect } from 'react';
import { Button, message } from 'antd';
import MethodSelect from './MethodSelect';
import UrlInput from './UrlInput';
import { sendRequest } from '../../utils/axiosClient';
import { useHistoryStore } from '../../store/historyStore';
import { useTabStore } from '../../store/tabStore';

export default function RequestControls({
  tabId,
  onResponse,
}: {
  tabId: string;
  onResponse: (r: any) => void;
}) {
  // UI subscribes to tab reference only (no getTab inside selector)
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
  const addHistory = useHistoryStore((s) => s.add);
  const [loading, setLoading] = useState(false);

  // SEND logic uses getState().getTab(tabId) to obtain a snapshot safely (outside selector)
  const send = async () => {
    const snapshot = useTabStore.getState().getTab(tabId);
    if (!snapshot || !snapshot.url) return message.error('URL required');
    setLoading(true);
    try {
      const hdrs: Record<string, string> = {};
      snapshot.headers.forEach((h) => {
        if (h.key) hdrs[h.key] = h.value;
      });

      const cfg: any = {
        method: snapshot.method.toLowerCase(),
        url: snapshot.url,
        headers: hdrs,
      };

      if (snapshot.method !== 'GET') {
        if (snapshot.formData) {
          cfg.data = snapshot.formData;
          // allow axios to set content-type boundary
          if (cfg.headers['Content-Type']) delete cfg.headers['Content-Type'];
        } else if (snapshot.body) {
          try {
            cfg.data = JSON.parse(snapshot.body);
          } catch {
            cfg.data = snapshot.body;
          }
        }
      }

      const resp = await sendRequest(cfg);
      onResponse(resp);
      await addHistory({
        method: snapshot.method,
        url: snapshot.url,
        headers: hdrs,
        body: snapshot.body || null,
        timestamp: Date.now(),
      });
    } catch (err: any) {
      console.error(err);
      message.error('Request failed: ' + (err.message || 'unknown'));
    } finally {
      setLoading(false);
    }
  };

  // global Ctrl+Enter triggers send — do not re-create handler repeatedly
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') send();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
    // intentionally no tab dependency: send() reads fresh snapshot when invoked
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabId]);

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <MethodSelect tabId={tabId} />
      <UrlInput tabId={tabId} />
      <Button id="send-btn" type="primary" onClick={send} loading={loading}>
        Send (Ctrl+Enter)
      </Button>
    </div>
  );
}
