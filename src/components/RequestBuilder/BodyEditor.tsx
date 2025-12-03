import { Input } from 'antd';
import { useRequestStore } from '../../store/requestStore';

const { TextArea } = Input;

export default function BodyEditor() {
  const body = useRequestStore((s) => s.body);
  const setBody = useRequestStore((s) => s.setBody);
  return (
    <TextArea
      rows={12}
      placeholder='Raw body (JSON or text). Example: { "name": "joe" }'
      value={body}
      onChange={(e) => setBody(e.target.value)}
    />
  );
}
