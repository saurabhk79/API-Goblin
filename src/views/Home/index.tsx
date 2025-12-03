import { useEffect, useState } from 'react';
import { Card, List, Button, Space, Tabs } from 'antd';
import RequestControls from '../../components/RequestBuilder/RequestControls';
import ResponseViewer from '../../components/ResponseViewer/ResponseViewer';
import { useHistoryStore } from '../../store/historyStore';
import { useRequestStore } from '../../store/requestStore';
import HeadersEditor from '../../components/RequestBuilder/HeadersEditor';
import BodyEditor from '../../components/RequestBuilder/BodyEditor';

export default function HomeView() {
  const [response, setResponse] = useState<any | null>(null);
  const { entries, load, remove, clear } = useHistoryStore();
  const setMethod = useRequestStore((s) => s.setMethod);
  const setUrl = useRequestStore((s) => s.setUrl);
  const setHeaders = useRequestStore((s) => s.setHeaders);
  const setBody = useRequestStore((s) => s.setBody);

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        document.getElementById('send-btn')?.click();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const loadEntry = (e: any) => {
    setMethod(e.method);
    setUrl(e.url);
    const hdrs = e.headers
      ? Object.entries(e.headers).map(([k, v]) => ({
          key: k,
          value: typeof v === 'string' ? v : '',
        }))
      : [];
    setHeaders(hdrs);
    setBody(e.body || '');
  };

  return (
    <div>
      <div className="app-split">
        <div>
          <Card style={{ height: '100%' }}>
            <RequestControls onResponse={(r) => setResponse(r)} />
            <div style={{ marginTop: 12 }}>
              <Card size="small" style={{ marginTop: 12 }}>
                <Tabs defaultActiveKey="headers">
                  <Tabs.TabPane tab="Headers" key="headers">
                    <HeadersEditor />
                  </Tabs.TabPane>
                  <Tabs.TabPane tab="Body" key="body">
                    <BodyEditor />
                  </Tabs.TabPane>
                </Tabs>
              </Card>
            </div>
          </Card>
        </div>

        <div>
          <Card
            style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
          >
            <div style={{ flex: 1, marginBottom: 12 }}>
              <ResponseViewer resp={response} />
            </div>
            <div style={{ height: 280, overflow: 'auto' }}>
              <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                <h4>History</h4>
                <div>
                  <Button onClick={() => load()}>Refresh</Button>
                  <Button
                    onClick={() => clear()}
                    danger
                    style={{ marginLeft: 8 }}
                  >
                    Clear
                  </Button>
                </div>
              </Space>

              <List
                itemLayout="horizontal"
                dataSource={entries}
                renderItem={(item) => (
                  <List.Item
                    actions={[
                      <a key="load" onClick={() => loadEntry(item)}>
                        Load
                      </a>,
                      <a key="del" onClick={() => remove(item.id!)}>
                        Delete
                      </a>,
                    ]}
                  >
                    <List.Item.Meta
                      title={`${item.method} ${item.url}`}
                      description={new Date(item.timestamp).toLocaleString()}
                    />
                  </List.Item>
                )}
              />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
