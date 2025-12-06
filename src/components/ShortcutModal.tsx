import { Modal, List } from 'antd';

export default function ShortcutModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const items = [
    { k: 'Ctrl/Cmd + Enter', d: 'Send request' },
    { k: 'Ctrl/Cmd + K', d: 'Focus URL input' },
    { k: 'Ctrl/Cmd + Shift + H', d: 'Open history' },
    { k: 'Ctrl/Cmd + W', d: 'Close active tab' },
    { k: 'Ctrl/Cmd + Shift + N', d: 'New tab' },
    { k: 'Ctrl/Cmd + ? (Ctrl+Shift+/)', d: 'Open this shortcuts modal' },
  ];

  return (
    <Modal
      title="Keyboard Shortcuts"
      open={open}
      onOk={onClose}
      onCancel={onClose}
    >
      <List
        dataSource={items}
        renderItem={(it) => (
          <List.Item>
            <List.Item.Meta title={it.k} description={it.d} />
          </List.Item>
        )}
      />
    </Modal>
  );
}
