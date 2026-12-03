# dsh-skills-manager

[English](./README.md) | 中文

面向 [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness) 的官方规范插件。安装后无需修改 DSH 源码，即可在 DSH WebUI **设置** 界面独立入口中搜索、浏览、安装、更新与卸载 [Skills.sh](https://www.skills.sh/) 技能，并确保 DSH 自动发现已安装的本机技能。

## 一键安装

在最新公开版 DSH（已在 `0.2.2-rc.5` 实机验证，同时兼容 `0.2.0–0.2.2+`）下执行以下命令即可完成安装：

```bash
dsh plugin --profile web add github:AlphaOneKing/dsh-skills-manager
```

启动 DSH WebUI 后，进入 **设置 → Skills.sh 技能**（英文界面为 **Settings → Skills.sh**）：

```bash
dsh web
```

> 如需卸载本插件：
> ```bash
> dsh plugin --profile web remove dsh-skills-manager
> ```

---

## 核心功能

- **Skills.sh 关键词搜索**：直接查询 `https://www.skills.sh/api/search`，提供热门快捷关键词标签与短词（< 2 字符）提示。
- **完整技能信息卡片**：展示技能名称、简介（从 Skills.sh 详情页 Schema.org JSON-LD / `<meta>` 并发解析并做 TTL 缓存）、来源（**Skill Source**）、安装量及 Skills.sh 原始页面链接。
- **一键安装与 DSH 自动发现**：仅通过 `https://www.skills.sh/api/download/<catalogId>` 拉取快照，安装时自动规范化不合规的 `SKILL.md` YAML frontmatter，确保 `@deepseek-ai/dsh-skill-filesystem` 立即发现技能。
- **本机托管技能管理**：展示所有由本插件安装的技能（含 DSH 发现就绪状态徽章、本地目录名、来源、内容摘要 `Content Hash` 与链接），不误碰用户手工放入的技能。
- **更新检查与原子回滚更新**：支持单条/批量比对 Skills.sh 最新 `Content Hash`，清晰区分 `已是最新`、`有可用更新`、`来源失效`、`检查失败` 四种状态；更新前弹出确认框，并在 `$DSH_HOME/skills/.skills-manager/` 内暂存与备份，写盘失败自动回滚保留旧文件。
- **二次确认安全卸载**：卸载前要求前端弹窗 + 后端 `confirmed: true` 双端确认，核验托管归属权与目录围栏后仅删除技能目录内的目标文件夹。
- **全异常态兜底**：覆盖加载中、空结果、短关键词、网络失败重试、重复/覆盖安装确认、更新失败回滚与来源失效（HTTP 404 / 非 JSON 快照）。

---

## 系统架构与安全边界

```text
DSH WebUI 设置页（client/client.js — tsdown 打包的 __ModuleLoader__ lazy-CJS 产物）
  │  注册 settings.section + settings.section.icon + 中/英双语词典
  │  调用宿主 /dsh-skills-manager/* HTTP JSON 接口
  ▼
DSH 宿主插件（lib/index.js — Cordis 插件）
  ├── Host 准入围栏（复用 DSH connection.requestRejection / admit）
  ├── SkillsShClient（强约束仅访问 https://www.skills.sh/，绝不回退 GitHub API）
  │     ├── GET /api/search?q=<kw>&limit=<n>          ← 关键词检索
  │     ├── GET /<catalogId>                          ← 详情页 JSON-LD / <meta> 简介解析（并发≤4 + 5min 缓存）
  │     └── GET /api/download/<catalogId>             ← 拉取完整 { files, hash } 快照
  └── SkillStore（所有文件读写、暂存、备份与删除严格限定在 $DSH_HOME/skills 内）
        ├── PathSafety：目录名 kebab-case 白名单 + 相对路径过滤 + 逐段 lstat 拒符号链接 + realpath 围栏
        ├── FrontmatterNormalizer：确保 SKILL.md 满足 DSH 发现规则，同时保留上游原始 Content Hash
        └── 原子切换与单点账本：$DSH_HOME/skills/.skills-manager/{manifest.json,staging,backups}
```

---

## 核心架构取舍与关键人工决策

开发全程结合源码阅读与实机验证，针对 AI 容易忽略的工程边界做出了以下关键决策并沉淀为 ADR：

| 决策主题 | 选择方案与核心原因 | 文档与证据 |
|---|---|---|
| **纯 Skills.sh 数据源** | 强制校验 `url.origin === 'https://www.skills.sh'`；搜索后以有界并发（≤4）+ 5 分钟缓存抓详情页 JSON-LD 补齐简介，安装与更新直走 `/api/download` 的 `{ files, hash }`，既严守单数据源约束又避免搜索阶段拉取大快照。 | [ADR-0001](./docs/adr/0001-skills-sh-only-data-source.md) / PR `#8` |
| **技能目录四层安全围栏** | 除词法校验外，在写入/更新/卸载前逐段 `lstat` 拒绝符号链接并校验 `realpath` 祖先（从 `skillDir` 以下起走，避免 macOS `/var -> /private/var` 误报）；将清单、暂存与回滚备份全部收口到 `$DSH_HOME/skills/.skills-manager/`（DSH `depth: 1` 扫描自动忽略，零越界写入且避免跨分区 `EXDEV`）。 | [ADR-0002](./docs/adr/0002-skills-dir-confinement-and-atomic-state.md) / PR `#9`, `#10` |
| **发现兼容性 vs 更新准确性** | DSH 会静默忽略非法 `SKILL.md` frontmatter；因此安装时自动规范化 `name`（kebab-case）和 `description`，同时在 `manifest.json` 持久化上游原始 `Content Hash`，确保 DSH 100% 发现且不触发更新误报。 | [ADR-0003](./docs/adr/0003-frontmatter-normalization-for-dsh-discovery.md) / PR `#9` |
| **零配置一键安装** | 查验 DSH CLI 源码发现 `dsh plugin add github:...` 走 pnpm 会默认拦截 Git 依赖的 `prepare` 构建脚本；决定去掉 `prepare`、提交确定性预构建 `lib/` 与 `client/client.js`，并在 CI 加入 `git diff --exit-code lib client` 防止产物漂移。 | [ADR-0004](./docs/adr/0004-prebuilt-artifacts-for-zero-config-dsh-install.md) / PR `#7`, `#11` |
| **真机视觉验收补盲** | JSDOM 单测全部通过后，在 DSH `0.2.2-rc.5` 实机浏览器截图中发现亮色主题下 `--dsw-alias-state-success-secondary` 为高饱和绿底导致文字低对比度，立即改为半透明 tint 修复。 | PR `#11` |

---

## 本地构建与自动化测试

```bash
npm install          # 安装依赖
npm run typecheck    # 宿主、前端与测试三套严格 TypeScript 类型检查
npm run build        # 编译宿主（tsc）+ 前端懒加载包（tsdown + lightningcss + 壳体校验）
npm test             # 运行全部 Vitest 自动化测试（22 项，覆盖安装/更新回滚/卸载/路径安全/UI）
npm run check        # 一键串联执行 typecheck + build + test
```

---

## 开发过程追溯（Matt Pocock Skills）

本仓库严格按 [Matt Pocock Skills](https://github.com/mattpocock/skills) 工作流推进：

1. **仓库配置（`setup-matt-pocock-skills`）**：[AGENTS.md](./AGENTS.md)、[docs/agents/issue-tracker.md](./docs/agents/issue-tracker.md)（GitHub Issues）、[docs/agents/triage-labels.md](./docs/agents/triage-labels.md)、[docs/agents/domain.md](./docs/agents/domain.md)
2. **领域建模（`grill-with-docs`）**：[GLOSSARY.md](./GLOSSARY.md) 与 [docs/adr/0001–0004](./docs/adr/)
3. **规格与垂直切片（`to-spec` → `to-tickets`）**：父规格 Issue `#1` 下挂 5 个垂直切片子 Issue（`#2`–`#6`，含 GitHub 原生 Sub-issues 与 Blocked-by 依赖链）
4. **TDD 与分支 PR 交付（`tdd` → `code-review` → `pr`）**：全部功能经独立分支与 PR `#7`–`#11` 合入 `main`，每个 PR 均关联对应 Issue 并记录测试前后证据、AI 工具与模型及关键人工判断。

## 开源协议

[MIT](./LICENSE)
