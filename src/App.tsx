import { ConfigProvider, Layout } from 'antd';
import HomeView from './views/Home';

const { Header, Content } = Layout;

export default function App() {
  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1890ff',
        },
      }}
    >
      <Layout style={{ height: '100vh' }}>
        <Header style={{ color: 'white', fontWeight: 700 }}>API Goblin</Header>
        <Content style={{ padding: 16 }}>
          <HomeView />
        </Content>
      </Layout>
    </ConfigProvider>
  );
}
