import { useState } from 'react';
import { Button, message } from 'antd';
import MethodSelect from './MethodSelect';
import UrlInput from './UrlInput';
import { useRequestStore } from '../../store/requestStore';
import { sendRequest } from '../../utils/axiosClient';
import { useHistoryStore } from '../../store/historyStore';

export default function RequestControls({
  onResponse,
}: {
  onResponse: (r: any) => void;
}) {
  const method = useRequestStore((s) => s.method);
  const url = useRequestStore((s) => s.url);
  const headers = useRequestStore((s) => s.headers);
  const body = useRequestStore((s) => s.body);
  const addHistory = useHistoryStore((s) => s.add);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!url) return message.error('URL required');
    setLoading(true);
    try {
      const hdrs: Record<string, string> = {};
      headers.forEach((h) => {
        if (h.key) hdrs[h.key] = h.value;
      });
      const cfg: any = { method: method.toLowerCase(), url, headers: hdrs };
      if (method !== 'GET' && body) {
        // try parse JSON but fallback to raw
        try {
          cfg.data = JSON.parse(body);
        } catch (e) {
          cfg.data = body;
        }
      }
      const resp = await sendRequest(cfg);
      onResponse(resp);
      // add to history (store raw body as string)
      await addHistory({
        method,
        url,
        headers: hdrs,
        body: body || null,
        timestamp: Date.now(),
      });
    } catch (err: any) {
      console.error(err);
      message.error('Request failed: ' + (err.message || 'unknown'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', gap: 8 }}>
      <MethodSelect />
      <UrlInput />
      <Button id="send-btn" type="primary" onClick={send} loading={loading}>
        Send (Ctrl+Enter)
      </Button>
    </div>
  );
}
