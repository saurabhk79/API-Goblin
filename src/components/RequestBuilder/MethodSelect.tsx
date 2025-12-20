// [REFACTOR]
import { Select } from 'antd';
import { useTabStore } from '../../store/tabStore';

const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'];

export default function MethodSelect({ tabId }: { tabId: string }) {
  // read only the tab object reference (selector is simple field)
  const tab = useTabStore((s) => s.tabs[tabId]);
  const updateTab = useTabStore((s) => s.updateTab);

  if (!tab) return null;

  return (
    <Select
      value={tab.method}
      onChange={(v) => updateTab(tabId, { method: v })}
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
