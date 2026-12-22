# FolioBranch Desktop Web Lab

从主仓库 `FolioBranch` 提取出的独立桌面 Web UI 项目，用于单独调整 UX/UI。

- 标准 Vite + React 结构：`index.html` / `src/` / `vite.config.ts` / `package.json`
- 不包含 Rust、Python 引擎、浏览器扩展、Portal、E2E
- 不依赖任何后端：Vite 注入 `window.__FOLIOBRANCH_DESKTOP__` 演示桌面壳，API 自动走 `src/lib/sandbox/*` 模拟数据

## 启动

```bash
npm install
npm run dev
```

打开 <http://127.0.0.1:1431>。

其他命令：

```bash
npm run build        # 生产构建到 dist/
npm run preview      # 预览 dist/（同样是 1431）
npm run typecheck    # tsc --noEmit
npm run appearance:generate  # 改了 src/appearance/themes/*.json 后重新生成主题产物
```

端口被占用时可覆盖：`FOLIOBRANCH_DESKTOP_WEB_PORT=1432 npm run dev`（Windows PowerShell：`$env:FOLIOBRANCH_DESKTOP_WEB_PORT=1432; npm run dev`）。

## 适合改的地方

- 页面与功能：`src/pages/`、`src/features/`
- 共享组件与样式：`src/components/`、`src/styles/`、`src/index.css`
- 视觉主题与界面微调：`src/appearance/`
- 模拟数据：`src/lib/sandbox/seedPersonal.ts`、`src/lib/sandbox/seedShowcase.ts`

浏览器沙盒状态保存在 `localStorage` 的 `foliobranch.sandbox.v1`；清掉该项（或清站点数据）即可恢复到种子数据。

## 回迁主仓库

保持 `src/` 路径与主仓库一致，只复制修改过的 `src/**` 文件回去即可。若改了主题 JSON，需同时回迁 `src/appearance/themes/*.json` 与重新生成的：

- `src/appearance/tokens/colors/*.css`
- `src/appearance/colors.generated.css`
- `src/appearance/themes.generated.ts`
- `public/theme-init.js`

不要把本项目的 `node_modules/`、`dist/`、`vite.config.ts` 覆盖回主仓库。
