import { useState } from 'react';
import { Input, Button, Space, Tooltip } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  CodeOutlined,
} from '@ant-design/icons';
import { useTabStore } from '../../store/tabStore';

const { TextArea } = Input;

export default function BodyEditor({ tabId }: { tabId: string }) {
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
  const [valid, setValid] = useState<boolean | null>(null);

  const tryFormat = () => {
    if (!tab.body) return;
    try {
      const parsed = JSON.parse(tab.body);
      const text = JSON.stringify(parsed, null, 2);
      updateTab(tabId, { body: text });
      setValid(true);
    } catch (e) {
      setValid(false);
      console.log('failed to format json', e);
    }
  };

  const tryValidate = () => {
    if (!tab.body) {
      setValid(null);
      return;
    }
    try {
      JSON.parse(tab.body);
      setValid(true);
    } catch (e) {
      setValid(false);
      console.log('Failed to validate json', e);
    }
  };

  const onChange = (val: string) => {
    updateTab(tabId, { body: val });
    if (val.length < 2000) {
      try {
        JSON.parse(val);
        setValid(true);
      } catch {
        setValid(false);
      }
    } else {
      setValid(null);
    }
  };

  return (
    <div>
      <Space style={{ marginBottom: 8 }}>
        <Button icon={<CodeOutlined />} onClick={tryFormat}>
          Format JSON
        </Button>
        <Tooltip title="Quick validate JSON">
          <Button onClick={tryValidate}>
            {valid === null ? (
              'Validate'
            ) : valid ? (
              <CheckCircleOutlined style={{ color: 'green' }} />
            ) : (
              <CloseCircleOutlined style={{ color: 'red' }} />
            )}
          </Button>
        </Tooltip>
      </Space>

      <TextArea
        rows={12}
        placeholder='Raw body (JSON or text). Example: { "name": "joe" }'
        value={tab.body}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
