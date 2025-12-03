import { Button, Input, Space } from 'antd';
import { useRequestStore } from '../../store/requestStore';

export default function HeadersEditor() {
  const headers = useRequestStore((s) => s.headers);
  const setHeaders = useRequestStore((s) => s.setHeaders);

  const update = (idx: number, key: string, value: string) => {
    const copy = headers.slice();
    copy[idx] = { key, value };
    setHeaders(copy);
  };

  const addRow = () => setHeaders([...headers, { key: '', value: '' }]);
  const removeRow = (i: number) =>
    setHeaders(headers.filter((_, idx) => idx !== i));

  return (
    <div>
      {headers.map((h, i) => (
        <Space key={i} style={{ display: 'flex', marginBottom: 8 }}>
          <Input
            placeholder="Header"
            value={h.key}
            onChange={(e) => update(i, e.target.value, h.value)}
            style={{ width: 220 }}
          />
          <Input
            placeholder="Value"
            value={h.value}
            onChange={(e) => update(i, h.key, e.target.value)}
            style={{ width: 360 }}
          />
          <Button onClick={() => removeRow(i)}>Remove</Button>
        </Space>
      ))}
      <Button type="dashed" onClick={addRow} block>
        + Add header
      </Button>
    </div>
  );
}
