import { useEffect, useState } from 'react';
import { Card, Typography, Tabs, Button, Spin, Alert } from 'antd';
import JsonViewer from './JsonViewer';

export default function ResponseViewer({
  resp,
  request,
}: {
  resp: any | null;
  request?: { method?: string; url?: string };
}) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  if (!resp) return <Card>Send a request to see response</Card>;

  const ctRaw =
    (resp.headers &&
      (resp.headers['content-type'] || resp.headers['Content-Type'] || '')) ||
    '';
  const contentType = String(ctRaw).toLowerCase();

  const tryFetchImage = async () => {
    if (!request || !request.url) {
      setImageError('No request URL available');
      return;
    }
    if ((request.method || 'GET').toUpperCase() !== 'GET') {
      setImageError('Image preview requires GET request');
      return;
    }
    setLoadingImage(true);
    setImageError(null);
    try {
      const r = await fetch(request.url);
      if (!r.ok) throw new Error(`Failed ${r.status}`);
      const blob = await r.blob();
      const obj = URL.createObjectURL(blob);
      setImageUrl(obj);
    } catch (e: any) {
      setImageError(e.message || 'Failed to fetch image');
    } finally {
      setLoadingImage(false);
    }
  };

  return (
    <Card>
      <Typography.Paragraph>
        <strong>Status:</strong> {resp.status} — {resp.statusText}
      </Typography.Paragraph>
      <Typography.Paragraph>
        <strong>Time:</strong> {resp.timeMs} ms
      </Typography.Paragraph>

      <Tabs defaultActiveKey="pretty">
        <Tabs.TabPane tab="Pretty" key="pretty">
          {typeof resp.data === 'object' ? (
            <JsonViewer data={resp.data} />
          ) : (
            <pre style={{ whiteSpace: 'pre-wrap' }}>{String(resp.data)}</pre>
          )}
        </Tabs.TabPane>

        <Tabs.TabPane tab="Raw" key="raw">
          <pre
            style={{ whiteSpace: 'pre-wrap', maxHeight: 420, overflow: 'auto' }}
          >
            {typeof resp.data === 'object'
              ? JSON.stringify(resp.data, null, 2)
              : String(resp.data)}
          </pre>
          <div style={{ marginTop: 8 }}>
            <Button
              onClick={() => {
                // download raw text as file
                const blob = new Blob(
                  [
                    typeof resp.data === 'object'
                      ? JSON.stringify(resp.data, null, 2)
                      : String(resp.data),
                  ],
                  { type: 'text/plain' }
                );
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = 'response.txt';
                link.click();
                URL.revokeObjectURL(link.href);
              }}
            >
              Download
            </Button>
          </div>
        </Tabs.TabPane>

        <Tabs.TabPane tab="Headers" key="headers">
          <pre style={{ whiteSpace: 'pre-wrap' }}>
            {JSON.stringify(resp.headers, null, 2)}
          </pre>
        </Tabs.TabPane>

        {contentType.includes('text/html') && (
          <Tabs.TabPane tab="HTML" key="html">
            <div style={{ height: 520 }}>
              <iframe
                title="html-preview"
                srcDoc={
                  typeof resp.data === 'string' ? resp.data : String(resp.data)
                }
                style={{ width: '100%', height: '100%', border: 'none' }}
                sandbox="allow-scripts allow-same-origin"
              />
            </div>
          </Tabs.TabPane>
        )}

        {contentType.includes('image') && (
          <Tabs.TabPane tab="Image" key="image">
            {imageError && <Alert type="error" message={imageError} />}
            {loadingImage ? (
              <Spin />
            ) : imageUrl ? (
              <img
                src={imageUrl}
                style={{ maxWidth: '100%', maxHeight: 520 }}
                alt="response"
              />
            ) : (
              <div>
                <p>
                  Image preview requires re-fetching via GET (safe) — click
                  below to fetch the image blob and preview it.
                </p>
                <Button onClick={tryFetchImage}>Fetch & Preview Image</Button>
              </div>
            )}
          </Tabs.TabPane>
        )}
      </Tabs>
    </Card>
  );
}
