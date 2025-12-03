import { Select } from 'antd';
import { useRequestStore } from '../../store/requestStore';

const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'];

export default function MethodSelect() {
  const method = useRequestStore((s) => s.method);
  const setMethod = useRequestStore((s) => s.setMethod);
  return (
    <Select
      value={method}
      onChange={(v) => setMethod(v)}
      style={{ width: 110 }}
    >
      {methods.map((m) => (
        <Select.Option key={m} value={m}>
          {m}
        </Select.Option>
      ))}
    </Select>
  );
}
