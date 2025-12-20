import { useEffect, useMemo, useState } from 'react';
import { Card, Tabs, Button } from 'antd';
import type { TabsProps } from 'antd';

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
import { HistoryOutlined } from '@ant-design/icons';

const LS_ACTIVE = 'api-goblin-last-active-tab';

type UITab = { id: string; title: string };

function getInitialTab(): UITab {
  const saved = localStorage.getItem(LS_ACTIVE);
  return {
    id: saved || String(Date.now()),
    title: 'Request 1',
  };
}

export default function HomeView() {
  const { load } = useHistoryStore();
  const { initTab, removeTab } = useTabStore();

  const [response, setResponse] = useState<any | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const [tabs, setTabs] = useState<UITab[]>(() => [getInitialTab()]);
  const [active, setActive] = useState<string>(() => getInitialTab().id);
  const [activeMode, setActiveMode] = useState<string>('edit')

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    initTab(active);
    localStorage.setItem(LS_ACTIVE, active);
  }, [active, initTab]);

  const createTab = () => {
    const id = String(Date.now());
    setTabs((t) => [...t, { id, title: `Request ${t.length + 1}` }]);
    setActive(id);
    initTab(id);
  };

  const closeTab = (id: string) => {
    if (tabs.length === 1) return;

    removeTab(id);
    setTabs((t) => t.filter((x) => x.id !== id));

    if (active === id) {
      const remaining = tabs.filter((x) => x.id !== id);
      setActive(remaining[0].id);
    }
  };

  const loadEntry = (e: any) => {
    const updateTab = useTabStore.getState().updateTab;

    const hdrs = e.headers
      ? Object.entries(e.headers).map(([k, v]) => ({
          key: k,
          value: String(v),
        }))
      : [];

    updateTab(active, {
      method: e.method,
      url: e.url,
      headers: hdrs as any,
      body: e.body || '',
    });
  };

  const currentTabSnapshot = useTabStore((s) => s.tabs[active]);

  const mainTabItems: TabsProps['items'] = useMemo(
    () =>
      tabs.map((t) => ({
        key: t.id,
        label: t.title,
        closable: tabs.length > 1,
        children: (
          <>
            <RequestControls
              tabId={t.id}
              onResponse={(resp) => {
                setResponse(resp);
                setActiveMode('response')
              }}
            />

            <Tabs
              style={{ marginTop: 12 }}
              activeKey={activeMode}
              onChange={setActiveMode}
              items={[
                {
                  key: 'edit',
                  label: 'Edit',
                  children: (
                    <>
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
                        <Tabs
                          defaultActiveKey="raw"
                          items={[
                            {
                              key: 'raw',
                              label: 'Raw',
                              children: <BodyEditor tabId={t.id} />,
                            },
                            {
                              key: 'form',
                              label: 'Form Data',
                              children: <FormDataEditor tabId={t.id} />,
                            },
                          ]}
                        />
                      </Card>
                    </>
                  ),
                },
                {
                  key: 'response',
                  label: 'Response',
                  children: (
                    <>
                      <ResponseViewer
                        resp={response}
                        request={currentTabSnapshot}
                      />
                      {response && typeof response.data === 'object' && (
                        <JsonViewer data={response.data} />
                      )}
                    </>
                  ),
                },
              ]}
            />
          </>
        ),
      })),
    [tabs, response, currentTabSnapshot, activeMode]
  );


  return (
    <div style={{ height: '100%' }}>
      <Card style={{ height: '100%' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginBottom: 12,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 8,
              width: '100%',
            }}
          >
            <Button onClick={createTab}>+ New tab</Button>
            <Button
              onClick={() => setHistoryOpen(true)}
              icon={<HistoryOutlined />}
            ></Button>
          </div>
        </div>

        <Tabs
          type="editable-card"
          activeKey={active}
          items={mainTabItems}
          onChange={setActive}
          onEdit={(key, action) => {
            if (action === 'remove') {
              closeTab(String(key));
            } else if (action === 'add') {
              createTab();
            }
          }}
        />
      </Card>

      <HistorySidebar
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        onLoad={loadEntry}
      />
    </div>
  );
}
