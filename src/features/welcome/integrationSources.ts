export type IntegrationSourceId = 'clip' | 'agent' | 'offline';

export interface IntegrationSource {
  id: IntegrationSourceId;
  label: string;
  meta: string;
  icon: 'puzzle' | 'bot' | 'offline';
  target: string;
  resultTitle: string;
  resultBody: string;
  payload: string;
}

export const INTEGRATION_SOURCES: IntegrationSource[] = [
  {
    id: 'clip',
    label: '浏览器扩展 · 划词速记',
    meta: 'MV3 · 连接本机 8001',
    icon: 'puzzle',
    target: '今日小记 · 未整理',
    resultTitle: '好的写作工具，应该像一张干净的桌面。',
    resultBody:
      '选中的一句话与来源会被记录。桌面端暂时没开时，先进入扩展的本地队列，恢复后再同步。',
    payload: `POST /api/ingest
{
  "type": "memo",
  "text": "好的写作工具，应该像一张干净的桌面。",
  "source": "reading.example"
}`,
  },
  {
    id: 'agent',
    label: 'MCP / Agent · 归档写入',
    meta: 'Bearer Token · 角色能力交集',
    icon: 'bot',
    target: '写作/关于注意力的三种练习.md',
    resultTitle: '整理后的资料，直接进入指定工作区。',
    resultBody:
      'Agent 可以写入小记，也可以把整理后的 Markdown 归档到指定工作区；最终能力受 Token scopes 与角色权限限制。',
    payload: `POST /api/ingest
Authorization: Bearer gk_clip_***
{
  "type": "note",
  "workspaceId": "personal",
  "labels": ["MCP", "资料收藏"]
}`,
  },
  {
    id: 'offline',
    label: '离线队列 · 恢复后同步',
    meta: '桌面端未启动时暂存',
    icon: 'offline',
    target: '队列 → 本机工作区',
    resultTitle: '先接住想法，不因为离线而丢失。',
    resultBody:
      '划词内容先保存在浏览器扩展的本地队列。等桌面端恢复连接，再通过同一个本机入口写入，不经过云端。',
    payload: `pending: 1
queue: browser-extension
target: 127.0.0.1:8001
transport: loopback only`,
  },
];
