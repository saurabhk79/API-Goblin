import React from 'react';
import { Drawer, Input, List, Button, Space, Tag } from 'antd';
import { useHistoryStore } from '../../store/historyStore';

type Props = {
  open: boolean;
  onClose: () => void;
  onLoad: (entry: any) => void;
};

export default function HistorySidebar({ open, onClose, onLoad }: Props) {
  const { entries, load, remove, clear } = useHistoryStore();

  const [query, setQuery] = React.useState('');
  const [methodFilter, setMethodFilter] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (open) load();
  }, [open, load]);

  const filtered = React.useMemo(() => {
    return entries.filter((e) => {
      if (methodFilter && e.method !== methodFilter) return false;
      if (!query) return true;

      const lower = query.toLowerCase();
      return (
        e.url.toLowerCase().includes(lower) ||
        (e.body || '').toLowerCase().includes(lower)
      );
    });
  }, [entries, query, methodFilter]);

  return (
    <Drawer
      title="History"
      placement="right"
      size={'large'}
      open={open}
      onClose={onClose}
    >
      <Space style={{ width: '100%', marginBottom: 12 }}>
        <Input.Search
          placeholder="Search URL or body"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          allowClear
          enterButton
        />

        <MethodFilter value={methodFilter} onChange={setMethodFilter} />
      </Space>

      <List
        dataSource={filtered}
        style={{ marginBottom: 60 }}
        renderItem={(item) => (
          <List.Item
            actions={[
              <a
                key="load"
                onClick={() => {
                  onLoad(item);
                  onClose();
                }}
              >
                Load
              </a>,
              <a key="delete" onClick={() => remove(item.id!)}>
                Delete
              </a>,
            ]}
          >
            <List.Item.Meta
              title={
                <>
                  <Tag color="blue">{item.method}</Tag> {item.url}
                </>
              }
              description={new Date(item.timestamp).toLocaleString()}
            />
          </List.Item>
        )}
      />

      <div
        style={{
          position: 'absolute',
          bottom: 16,
          right: 16,
          display: 'flex',
          gap: 8,
        }}
      >
        <Button danger onClick={() => clear()}>
          Clear all
        </Button>
        <Button onClick={() => load()}>Refresh</Button>
      </div>
    </Drawer>
  );
}

// Small method filter component
function MethodFilter({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (m: string | null) => void;
}) {
  const methods = [
    'ALL',
    'GET',
    'POST',
    'PUT',
    'PATCH',
    'DELETE',
    'OPTIONS',
    'HEAD',
  ];

  return (
    <select
      value={value || 'ALL'}
      onChange={(e) =>
        onChange(e.target.value === 'ALL' ? null : e.target.value)
      }
      style={{ padding: '6px 10px', borderRadius: 6 }}
    >
      {methods.map((m) => (
        <option key={m} value={m}>
          {m}
        </option>
      ))}
    </select>
  );
}
