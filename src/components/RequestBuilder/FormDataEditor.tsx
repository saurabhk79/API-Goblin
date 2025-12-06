import { useState } from 'react';
import { Button, Input, Space, Upload } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useTabStore } from '../../store/tabStore';

type Pair = { key: string; value: string | File | null; isFile?: boolean };

export default function FormDataEditor({ tabId }: { tabId: string }) {
  const updateTab = useTabStore((s) => s.updateTab);

  // local UI state for pairs (we sync to store formData when changed)
  const [pairs, setPairs] = useState<Pair[]>([
    { key: '', value: '', isFile: false },
  ]);

  const emit = (list: Pair[]) => {
    const fd = new FormData();
    list.forEach((p) => {
      if (!p.key) return;
      if (p.isFile && p.value instanceof File) fd.append(p.key, p.value);
      else fd.append(p.key, String(p.value || ''));
    });
    updateTab(tabId, { formData: fd });
  };

  const update = (i: number, part: Partial<Pair>) => {
    const copy = pairs.slice();
    copy[i] = { ...copy[i], ...part };
    setPairs(copy);
    emit(copy);
  };

  const add = () => {
    const next = [...pairs, { key: '', value: '', isFile: false }];
    setPairs(next);
    // no-op emit until user fills
  };
  const remove = (i: number) => {
    const next = pairs.filter((_, idx) => idx !== i);
    setPairs(next);
    emit(next);
  };

  return (
    <div>
      {pairs.map((p, i) => (
        <Space key={i} style={{ display: 'flex', marginBottom: 8 }}>
          <Input
            placeholder="Key"
            value={p.key}
            onChange={(e) => update(i, { key: e.target.value })}
          />
          {p.isFile ? (
            <Upload
              beforeUpload={(file) => {
                update(i, { value: file });
                return false;
              }}
              showUploadList={{ showRemoveIcon: true }}
            >
              <Button icon={<UploadOutlined />}>Select file</Button>
            </Upload>
          ) : (
            <Input
              placeholder="Value"
              value={String(p.value || '')}
              onChange={(e) => update(i, { value: e.target.value })}
            />
          )}
          <Button onClick={() => update(i, { isFile: !p.isFile })}>
            {p.isFile ? 'Text' : 'File'}
          </Button>
          <Button danger onClick={() => remove(i)}>
            Remove
          </Button>
        </Space>
      ))}
      <Button type="dashed" onClick={add} block>
        + Add field
      </Button>
    </div>
  );
}
