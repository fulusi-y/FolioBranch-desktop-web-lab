export const SANDBOX_PAGE = {
  title: '如何建立高信噪比的个人研究知识流',
  domain: 'notes.editorial-lab.example',
  url: 'https://notes.editorial-lab.example/research-workflow',
  paragraphs: [
    '阅读网页长文或技术文档时，真正值得留存的往往不是整篇复制，而是触发你思考的那两三句话，以及当时脑海里闪过的一句批注。',
    '优秀的速记工具应当区分「捕捉时刻」与「整理时刻」：在浏览器里看到好内容时，只需零摩擦划词记录为小记；回到工作台后再决定是否升级为结构化笔记并归档进目录。',
    '当外部浏览器扩展与未来的 MCP Agent 共享同一套标准化写入接口时，无论是人工划词还是智能体自动摘要，最终都会以纯 Markdown 与完整版本记录沉淀到你的本地工作区。',
  ],
};

export const MCP_REQUEST_SAMPLE = `POST http://127.0.0.1:8001/api/ingest
Authorization: Bearer <INGEST_TOKEN>
Content-Type: application/json

{
  "type": "memo",
  "content": "AI Agent 摘要或摘录",
  "comment": "可选批注",
  "contentFormat": "raw",
  "labels": ["MCP"],
  "source": {
    "kind": "mcp",
    "url": "https://example.com/article",
    "title": "页面标题"
  }
}`;

export const ICON_BUTTON_CLASS =
  'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-[var(--color-text-muted)]';

export const FIELD_INPUT_CLASS =
  'w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-bg)] px-2.5 py-1.5 text-xs text-[var(--color-text)] transition-colors focus:border-[var(--color-accent)] focus:outline-none';
