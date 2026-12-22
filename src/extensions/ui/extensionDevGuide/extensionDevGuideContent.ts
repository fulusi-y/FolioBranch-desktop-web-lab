export const APPEARANCE_EXAMPLE = `{
  "id": "com.example.appearance.pill",
  "type": "appearance",
  "name": "Pill Shape",
  "version": "1.0.0",
  "apiVersion": 1,
  "description": "更大的容器圆角。",
  "capabilities": ["shape"],
  "permissions": [],
  "preview": {
    "label": "胶囊圆角",
    "description": "把主要容器圆角提升到 2rem。"
  },
  "values": { "shape": "pill" },
  "tokens": {
    "--radius-lg": "2rem",
    "--radius-xl": "2rem"
  }
}`;

export const CONTENT_EXAMPLE = `{
  "id": "com.example.content.brief",
  "type": "content",
  "name": "Brief Pack",
  "version": "1.0.0",
  "apiVersion": 1,
  "description": "摘要提示块与模板。",
  "capabilities": ["directive", "renderer", "template"],
  "permissions": [],
  "preview": {
    "label": "简报包",
    "description": "项目周报内容原语。"
  },
  "renderers": [{
    "id": "brief-callout",
    "kind": "declarative",
    "spec": {
      "primitive": "callout",
      "title": "摘要",
      "defaults": { "type": "tip" }
    }
  }],
  "directives": [{
    "name": "brief",
    "children": "markdown",
    "renderer": "brief-callout"
  }],
  "templates": [{
    "id": "daily-log",
    "name": "每日记录",
    "body": "## {{date}} 每日记录\\n\\n- 待补充\\n"
  }]
}`;

export const VIEW_EXAMPLE = `{
  "id": "com.example.view.pinned",
  "type": "view",
  "name": "Pinned Table",
  "version": "1.0.0",
  "apiVersion": 1,
  "description": "只显示置顶笔记的表格视图。",
  "capabilities": ["view", "query", "layout"],
  "permissions": ["notes:read"],
  "preview": {
    "label": "置顶优先",
    "description": "只读表格视图。"
  },
  "views": [{
    "id": "pinned-table",
    "label": "置顶优先",
    "source": "notes",
    "layout": "table",
    "query": {
      "filter": { "field": "pinned", "op": "eq", "value": true },
      "sort": [{ "field": "updatedAt", "direction": "desc" }],
      "limit": 200
    }
  }]
}`;

export const AI_EXAMPLE = `{
  "id": "com.example.ai.summary",
  "type": "ai",
  "name": "Summary Assistant",
  "version": "1.0.0",
  "apiVersion": 1,
  "description": "摘要动作。",
  "capabilities": ["action"],
  "permissions": ["notes:read", "notes:write"],
  "preview": {
    "label": "摘要助手",
    "description": "生成摘要提案。"
  },
  "actions": [{
    "id": "summary",
    "label": "生成摘要",
    "description": "提取正文要点。",
    "scope": ["note"],
    "inputSchema": { "type": "object" },
    "output": "diff",
    "handler": "summary",
    "confirm": "always"
  }]
}`;

export const EXTENSION_POINTS = [
  ['appearance', '颜色、字体、密度、控件、布局、材质、圆角', '声明式 token / values / CSS'],
  ['content', 'Markdown directive、模板、声明式渲染器', 'callout / chart / gallery 等 host primitive'],
  ['view', '只读 Query DSL 与布局', 'list / table / board / calendar / graph / dashboard'],
  ['ai', '本地动作与未来 provider 动作', 'proposal → diff → confirm → audit → undo'],
];
