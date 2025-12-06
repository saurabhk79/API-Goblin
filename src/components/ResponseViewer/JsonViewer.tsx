// import { JsonView, defaultStyles } from 'react18-json-view'
import JsonView from 'react18-json-view';
import 'react18-json-view/src/style.css';

export default function JsonViewer({ data }: { data: any }) {
  if (!data || typeof data !== 'object')
    return <div style={{ padding: 8 }}>No JSON</div>;
  return (
    <div style={{ maxHeight: 520, overflow: 'auto' }}>
      <JsonView src={data} collapsed={2} theme="vscode" enableClipboard />
    </div>
  );
}
