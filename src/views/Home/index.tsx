import { useEffect, useState } from 'react';
import { Card, Tabs, Button } from 'antd';
import RequestControls from '../../components/RequestBuilder/RequestControls';
import HeadersEditor from '../../components/RequestBuilder/HeadersEditor';
import BodyEditor from '../../components/RequestBuilder/BodyEditor';
import FormDataEditor from '../../components/RequestBuilder/FormDataEditor';
import QueryParamsEditor from '../../components/RequestBuilder/QueryParamsEditor';
import ResponseViewer from '../../components/ResponseViewer/ResponseViewer';
import JsonViewer from '../../components/ResponseViewer/JsonViewer';
import HistorySidebar from '../../components/History/HistorySidebar';
import { useTabStore } from '../../store/tabStore';
import { useHistoryStore } from '../../store/historyStore';

const LS_ACTIVE = 'postman-lite-last-active-tab';

export default function HomeView() {
  const [response, setResponse] = useState<any | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const { load } = useHistoryStore();
  const initTab = useTabStore((s) => s.initTab);
  const removeTab = useTabStore((s) => s.removeTab);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [tabs, setTabs] = useState<Array<{ id: string; title: string }>>([]);
  const [active, setActive] = useState<string>(
    () => localStorage.getItem(LS_ACTIVE) || ''
  );

  useEffect(() => {
    if (!active) {
      const id = '1';
      initTab(id);
      setTabs([{ id, title: 'Request 1' }]);
      setActive(id);
      localStorage.setItem(LS_ACTIVE, id);
      return;
    }

    initTab(active);
    setTabs([{ id: active, title: 'Request' }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (active) localStorage.setItem(LS_ACTIVE, active);
  }, [active]);

  const createTab = () => {
    const id = String(Date.now());
    initTab(id);
    setTabs((t) => [...t, { id, title: `Request ${t.length + 1}` }]);
    setActive(id);
  };

  const closeTab = (key: string) => {
    const id = String(key);
    removeTab(id);
    setTabs((t) => t.filter((x) => x.id !== id));
    if (active === id) {
      const remaining = tabs.filter((x) => x.id !== id);
      setActive(remaining[0]?.id || '');
    }
  };

  const loadEntry = (e: any) => {
    const updateTab = useTabStore.getState().updateTab;
    const hdrs = e.headers
      ? Object.entries(e.headers).map(([k, v]) => ({ key: k, value: v }))
      : [];
    updateTab(active, {
      method: e.method,
      url: e.url,
      headers: hdrs as any,
      body: e.body || '',
    });
  };

  const currentTabSnapshot = useTabStore((s) => s.tabs[active]);

  return (
    <div style={{ height: '100%' }}>
      <div style={{ display: 'flex', gap: 12, height: '100%' }}>
        <div style={{ flex: 1 }}>
          <Card style={{ height: '100%' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <div>
                <Button onClick={() => setHistoryOpen(true)}>History</Button>
                <Button onClick={createTab} style={{ marginLeft: 8 }}>
                  + New tab
                </Button>
              </div>
            </div>

            <Tabs
              activeKey={active}
              onChange={(k) => setActive(String(k))}
              type="editable-card"
              onEdit={(key, action) => {
                if (action === 'remove') closeTab(String(key));
              }}
            >
              {tabs.map((t) => (
                <Tabs.TabPane
                  tab={t.title}
                  key={t.id}
                  closable={tabs.length > 1}
                >
                  <RequestControls
                    tabId={t.id}
                    onResponse={(r) => setResponse(r)}
                  />

                  <Tabs style={{ marginTop: 12 }} defaultActiveKey="edit">
                    <Tabs.TabPane tab="Edit" key="edit">
                      <Card
                        size="small"
                        title="Query Params"
                        style={{ marginBottom: 12 }}
                      >
                        <QueryParamsEditor tabId={t.id} />
                      </Card>
                      <Card
                        size="small"
                        title="Headers"
                        style={{ marginBottom: 12 }}
                      >
                        <HeadersEditor />
                      </Card>
                      <Card size="small" title="Body">
                        <Tabs defaultActiveKey="raw">
                          <Tabs.TabPane tab="Raw" key="raw">
                            <BodyEditor tabId={t.id} />
                          </Tabs.TabPane>
                          <Tabs.TabPane tab="Form Data" key="form">
                            <FormDataEditor tabId={t.id} />
                          </Tabs.TabPane>
                        </Tabs>
                      </Card>
                    </Tabs.TabPane>

                    <Tabs.TabPane tab="Response" key="response">
                      <ResponseViewer
                        resp={response}
                        request={currentTabSnapshot}
                      />
                      {response && typeof response.data === 'object' && (
                        <JsonViewer data={response.data} />
                      )}
                    </Tabs.TabPane>
                  </Tabs>
                </Tabs.TabPane>
              ))}
            </Tabs>
          </Card>
        </div>
      </div>

      <HistorySidebar
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onLoad={loadEntry}
      />
    </div>
  );
}
