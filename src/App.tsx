import { useEffect, useState } from 'react';
import { ConfigProvider, Layout, Segmented } from 'antd';
import { MoonOutlined, SunOutlined } from '@ant-design/icons';
import HomeView from './views/Home';
import ShortcutModal from './components/ShortcutModal';

const { Header, Content } = Layout;

export default function App() {
  const [dark, setDark] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isCtrl = e.ctrlKey || e.metaKey;
      const isShift = e.shiftKey;
      const key = e.key;
      if (isCtrl && isShift && (key === '?' || key === '/')) {
        e.preventDefault();
        setShortcutsOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1890ff',
          colorBgBase: dark ? '#141414' : undefined,
          colorTextBase: dark ? '#f0f0f0' : undefined,
        },
      }}
    >
      <Layout style={{ height: '100vh' }}>
        <Header
          style={{
            color: 'white',
            fontWeight: 700,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>API Goblin</div>
          <Segmented
            value={dark ? 'dark' : 'light'}
            onChange={(val) => setDark(val === 'dark')}
            options={[
              {
                label: <SunOutlined />,
                value: 'light',
              },
              {
                label: <MoonOutlined />,
                value: 'dark',
              },
            ]}
          />
        </Header>

        <Content style={{ padding: 16 }}>
          <HomeView />
        </Content>

        <ShortcutModal
          open={shortcutsOpen}
          onClose={() => setShortcutsOpen(false)}
        />
      </Layout>
    </ConfigProvider>
  );
}
