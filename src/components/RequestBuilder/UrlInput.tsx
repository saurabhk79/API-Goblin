import { useEffect, useRef } from 'react';
import { Input, type InputRef } from 'antd';
import { useRequestStore } from '../../store/requestStore';

export default function UrlInput() {
  const url = useRequestStore((s) => s.url);
  const setUrl = useRequestStore((s) => s.setUrl);
  const ref = useRef<InputRef | null>(null);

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
      value={url}
      onChange={(e) => setUrl(e.target.value)}
      ref={ref}
      allowClear
    />
  );
}
