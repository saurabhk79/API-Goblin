import { Card, Tabs } from 'antd';

export default function ResponseViewer({ resp }: { resp: any | null }) {
  if (!resp) return <Card>Send a request to see response</Card>;
  return (
    <Tabs>
      <Tabs.TabPane
        tab="Pretty"
        key="pretty"
        style={{ maxHeight: '200px', overflow: 'auto' }}
      >
        <pre style={{ textWrap: 'pretty' }}>
          {JSON.stringify(resp.data, null, 2)}
        </pre>
      </Tabs.TabPane>
      <Tabs.TabPane
        tab="Raw"
        key="raw"
        style={{ maxHeight: '200px', overflow: 'auto' }}
      >
        <pre style={{ textWrap: 'pretty' }}>
          {typeof resp.data === 'string'
            ? resp.data
            : JSON.stringify(resp.data)}
        </pre>
      </Tabs.TabPane>
      <Tabs.TabPane
        tab="Headers"
        key="headers"
        style={{ maxHeight: '200px', overflow: 'auto' }}
      >
        <pre style={{ textWrap: 'pretty' }}>
          {JSON.stringify(resp.headers, null, 2)}
        </pre>
      </Tabs.TabPane>
    </Tabs>
  );
}
