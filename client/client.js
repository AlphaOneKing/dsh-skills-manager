window.__ModuleLoader__.load({ id: "dsh-skills-manager", factory: (require) => {


		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_jsx_runtime = require("react/jsx-runtime");
		// src/client/locales.ts
		const en = {
			nav: "Skills.sh",
			title: "Skills.sh Skill Manager",
			subtitle: "Browse, install, update, and remove Skills.sh skills inside your DSH Skill Directory.",
			tabBrowse: "Browse Skills.sh",
			tabInstalled: "Installed",
			skillDirLabel: "Skill Directory",
			loadingHealth: "Connecting to DSH Skills Manager host...",
			healthError: "Unable to reach the DSH Skills Manager host service.",
			retry: "Retry",
			searchPlaceholder: "Search Skills.sh by keyword (e.g. react, typescript, testing)...",
			searchButton: "Search",
			searching: "Searching Skills.sh...",
			quickSearchLabel: "Try:",
			queryTooShort: "Please enter at least 2 characters to search Skills.sh.",
			searchEmptyTitle: "No matching skills found",
			searchEmptyBody: "Try a broader keyword or check spelling.",
			searchIdleTitle: "Discover Skills from Skills.sh",
			searchIdleBody: "Enter a keyword above or click a quick tag to browse community skills.",
			searchErrorFallback: "Failed to search Skills.sh. Check your network connection and retry.",
			noDescription: "No description provided on Skills.sh.",
			sourceLabel: "Source",
			installsSuffix: "installs",
			openOnSkillsSh: "Skills.sh ↗",
			sourceUnavailableBadge: "Source unavailable",
			installButton: "Install",
			installingButton: "Installing...",
			reinstallButton: "Reinstall",
			installedBadge: "Installed",
			installSuccessPrefix: "Installed",
			installErrorFallback: "Failed to install skill.",
			overwriteConfirmTitle: "Confirm Overwrite Installation",
			overwriteConfirmBody: "A skill folder with the same name already exists inside your DSH Skill Directory. Overwriting will replace its current files with the latest Snapshot from Skills.sh.",
			confirmOverwriteButton: "Confirm Overwrite",
			cancelButton: "Cancel",
			installedLoading: "Loading Managed Skills...",
			installedErrorFallback: "Failed to load Managed Skills.",
			installedEmptyTitle: "No Managed Skills Installed Yet",
			installedEmptyBody: "Switch to Browse Skills.sh to search and install skills into your DSH Skill Directory.",
			discoverableBadge: "Discoverable by DSH",
			notDiscoverableBadge: "SKILL.md missing or invalid",
			normalizedNote: "Frontmatter normalized for DSH",
			hashLabel: "Hash",
			localDirLabel: "Folder",
			refreshButton: "Refresh"
		};
		const zh = {
			nav: "Skills.sh 技能",
			title: "Skills.sh 技能管理",
			subtitle: "在 DSH 设置页直接浏览、安装、更新与卸载 Skills.sh 技能（所有变更严格限定在 DSH 技能目录内）。",
			tabBrowse: "浏览 Skills.sh",
			tabInstalled: "已安装技能",
			skillDirLabel: "DSH 技能目录",
			loadingHealth: "正在连接技能管理插件服务...",
			healthError: "无法连接技能管理插件后端服务，请重试。",
			retry: "重试",
			searchPlaceholder: "输入关键词搜索 Skills.sh（如 react、typescript、testing）...",
			searchButton: "搜索",
			searching: "正在从 Skills.sh 检索技能与简介...",
			quickSearchLabel: "热门关键词：",
			queryTooShort: "请至少输入 2 个字符再搜索 Skills.sh。",
			searchEmptyTitle: "未找到匹配的技能",
			searchEmptyBody: "请尝试更通用的关键词或检查拼写。",
			searchIdleTitle: "探索 Skills.sh 技能生态",
			searchIdleBody: "在上方输入关键词或点击热门标签，即可浏览和安装社区技能。",
			searchErrorFallback: "检索 Skills.sh 失败，请检查网络连接后重试。",
			noDescription: "Skills.sh 暂未提供该技能的文字简介。",
			sourceLabel: "来源",
			installsSuffix: "次安装",
			openOnSkillsSh: "Skills.sh ↗",
			sourceUnavailableBadge: "来源不可用",
			installButton: "安装",
			installingButton: "安装中...",
			reinstallButton: "覆盖重装",
			installedBadge: "已安装",
			installSuccessPrefix: "已安装",
			installErrorFallback: "技能安装失败。",
			overwriteConfirmTitle: "确认覆盖安装",
			overwriteConfirmBody: "DSH 技能目录中已存在同名技能文件夹。确认后将使用 Skills.sh 的最新快照覆盖替换该目录内的现有文件。",
			confirmOverwriteButton: "确认覆盖",
			cancelButton: "取消",
			installedLoading: "正在加载已安装技能...",
			installedErrorFallback: "加载本机已安装技能失败。",
			installedEmptyTitle: "尚未安装插件管理的技能",
			installedEmptyBody: "切换到「浏览 Skills.sh」标签页，搜索并安装技能到你的 DSH 技能目录。",
			discoverableBadge: "DSH 已可发现",
			notDiscoverableBadge: "缺少有效 SKILL.md",
			normalizedNote: "已自动规范化 frontmatter",
			hashLabel: "内容摘要",
			localDirLabel: "本地目录",
			refreshButton: "刷新"
		};
		// \0dsh-css:src/client/SkillsPanel.module.css.mjs
		const css = ".f67P4a_root{color:var(--dsw-alias-label-primary,#1f2328);font-family:var(--dsh-font-family-text,system-ui, -apple-system, sans-serif);flex-direction:column;gap:16px;padding:4px 0 24px;display:flex}.f67P4a_header{flex-direction:column;gap:6px;display:flex}.f67P4a_titleRow{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;display:flex}.f67P4a_title{color:var(--dsw-alias-label-primary,#1f2328);margin:0;font-size:18px;font-weight:600;line-height:1.3}.f67P4a_subtitle{color:var(--dsw-alias-label-secondary,#59636e);margin:0;font-size:13px;line-height:1.5}.f67P4a_dirBar{background:var(--dsw-alias-bg-layer-2,#7f7f7f14);border:1px solid var(--dsw-alias-border-l2,#7f7f7f33);border-radius:8px;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 12px;font-size:12px;display:flex}.f67P4a_dirLabel{color:var(--dsw-alias-label-secondary,#59636e);font-weight:600}.f67P4a_dirCode{font-family:var(--dsh-font-family-code,ui-monospace, SFMono-Regular, Menlo, monospace);color:var(--dsw-alias-label-primary,#1f2328);word-break:break-all}.f67P4a_tabs{border-bottom:1px solid var(--dsw-alias-border-l2,#7f7f7f33);flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding-bottom:8px;display:flex}.f67P4a_tabGroup{align-items:center;gap:6px;display:inline-flex}.f67P4a_tab{-webkit-appearance:none;appearance:none;cursor:pointer;color:var(--dsw-alias-label-secondary,#59636e);background:0 0;border:1px solid #0000;border-radius:8px;padding:6px 14px;font-size:13px;font-weight:500;transition:background .12s,color .12s,border-color .12s}.f67P4a_tab:hover{background:var(--dsw-alias-interactive-bg-hover,#7f7f7f1a);color:var(--dsw-alias-label-primary,#1f2328)}.f67P4a_tabActive{background:var(--dsw-alias-button-ghost-active-fill,#3b82f61f);border-color:var(--dsw-alias-button-ghost-active-border,#3b82f659);color:var(--dsw-alias-brand-text,#2563eb)}.f67P4a_searchForm{align-items:center;gap:8px;display:flex}.f67P4a_searchInput{border:1px solid var(--dsw-alias-border-l3,#7f7f7f52);background:var(--dsw-alias-bg-layer-1,transparent);min-width:0;color:var(--dsw-alias-label-primary,#1f2328);border-radius:8px;outline:none;flex:1;padding:9px 12px;font-size:13px}.f67P4a_searchInput:focus{border-color:var(--dsw-alias-border-selected,#2563eb)}.f67P4a_primaryButton{-webkit-appearance:none;appearance:none;cursor:pointer;background:var(--dsw-alias-button-primary-fill,#2563eb);color:var(--dsw-alias-label-on-color,#fff);white-space:nowrap;border:1px solid #0000;border-radius:8px;padding:7px 14px;font-size:12px;font-weight:500}.f67P4a_primaryButton:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover,#1d4ed8)}.f67P4a_primaryButton:disabled{opacity:.6;cursor:not-allowed}.f67P4a_secondaryButton{-webkit-appearance:none;appearance:none;border:1px solid var(--dsw-alias-border-l3,#7f7f7f4d);cursor:pointer;background:var(--dsw-alias-button-elevated-fill,transparent);color:var(--dsw-alias-label-primary,#1f2328);white-space:nowrap;border-radius:8px;padding:6px 12px;font-size:12px;font-weight:500}.f67P4a_secondaryButton:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,#7f7f7f1a)}.f67P4a_secondaryButton:disabled{opacity:.6;cursor:not-allowed}.f67P4a_quickRow{color:var(--dsw-alias-label-secondary,#59636e);flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;display:flex}.f67P4a_chip{-webkit-appearance:none;appearance:none;border:1px solid var(--dsw-alias-border-l2,#7f7f7f40);cursor:pointer;background:var(--dsw-alias-bg-layer-2,#7f7f7f14);color:var(--dsw-alias-label-primary,#1f2328);border-radius:999px;padding:3px 10px;font-size:12px}.f67P4a_chip:hover{background:var(--dsw-alias-interactive-bg-hover,#7f7f7f29)}.f67P4a_list{flex-direction:column;gap:10px;display:flex}.f67P4a_skillCard{background:var(--dsw-alias-card-fill,#7f7f7f0a);border:1px solid var(--dsw-alias-border-l2,#7f7f7f33);border-radius:10px;flex-direction:column;gap:8px;padding:14px 16px;display:flex}.f67P4a_skillHead{justify-content:space-between;align-items:flex-start;gap:12px;display:flex}.f67P4a_skillNameRow{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.f67P4a_skillActions{flex-shrink:0;align-items:center;gap:8px;display:inline-flex}.f67P4a_skillName{color:var(--dsw-alias-label-primary,#1f2328);margin:0;font-size:14px;font-weight:600}.f67P4a_skillDesc{color:var(--dsw-alias-label-secondary,#59636e);margin:0;font-size:13px;line-height:1.5}.f67P4a_metaRow{color:var(--dsw-alias-label-tertiary,#6b7280);flex-wrap:wrap;align-items:center;gap:12px;font-size:12px;display:flex}.f67P4a_metaSource{font-family:var(--dsh-font-family-code,ui-monospace, SFMono-Regular, Menlo, monospace)}.f67P4a_link{color:var(--dsw-alias-brand-text,#2563eb);font-weight:500;text-decoration:none}.f67P4a_link:hover{text-decoration:underline}.f67P4a_badgeSuccess{background:var(--dsw-alias-state-success-secondary,#16a34a24);color:var(--dsw-alias-state-success-primary,#15803d);border-radius:999px;align-items:center;padding:2px 8px;font-size:11px;font-weight:500;display:inline-flex}.f67P4a_badgeWarn{background:var(--dsw-alias-state-warn-secondary,#d9770624);color:var(--dsw-alias-state-warn-label,#b45309);border-radius:999px;align-items:center;padding:2px 8px;font-size:11px;font-weight:500;display:inline-flex}.f67P4a_badgeNeutral{background:var(--dsw-alias-bg-layer-2,#7f7f7f1f);color:var(--dsw-alias-label-secondary,#59636e);border-radius:999px;align-items:center;padding:2px 8px;font-size:11px;font-weight:500;display:inline-flex}.f67P4a_card{background:var(--dsw-alias-card-fill,#7f7f7f0a);border:1px solid var(--dsw-alias-border-l2,#7f7f7f33);border-radius:10px;padding:16px}.f67P4a_cardTitle{margin:0 0 6px;font-size:14px;font-weight:600}.f67P4a_cardBody{color:var(--dsw-alias-label-secondary,#59636e);margin:0;font-size:13px;line-height:1.5}.f67P4a_bannerSuccess{background:var(--dsw-alias-state-success-secondary,#16a34a1f);border:1px solid var(--dsw-alias-state-success-primary,#16a34a59);color:var(--dsw-alias-state-success-primary,#15803d);border-radius:8px;padding:10px 12px;font-size:13px}.f67P4a_hintBox{background:var(--dsw-alias-state-warn-secondary,#d977061f);border:1px solid var(--dsw-alias-state-warn-primary,#d9770659);color:var(--dsw-alias-state-warn-label,#b45309);border-radius:8px;padding:10px 12px;font-size:13px}.f67P4a_errorBox{background:var(--dsw-alias-state-error-secondary,#dc26261a);border:1px solid var(--dsw-alias-state-error-primary,#dc262666);color:var(--dsw-alias-state-error-primary,#dc2626);border-radius:8px;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;font-size:13px;display:flex}.f67P4a_button{-webkit-appearance:none;appearance:none;border:1px solid var(--dsw-alias-border-l3,#7f7f7f4d);cursor:pointer;background:var(--dsw-alias-button-elevated-fill,transparent);color:inherit;border-radius:7px;padding:6px 12px;font-size:12px;font-weight:500}.f67P4a_toolbar{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;display:flex}.f67P4a_dialogBackdrop{z-index:9999;background:var(--dsw-alias-bg-mask-2,#00000073);justify-content:center;align-items:center;padding:16px;display:flex;position:fixed;top:0;bottom:0;left:0;right:0}.f67P4a_dialog{background:var(--dsw-alias-bg-overlay,#fff);width:100%;max-width:440px;color:var(--dsw-alias-label-primary,#1f2328);border:1px solid var(--dsw-alias-border-l2,#7f7f7f40);border-radius:12px;flex-direction:column;gap:12px;padding:18px 20px;display:flex;box-shadow:0 12px 32px #0003}.f67P4a_dialogTitle{margin:0;font-size:15px;font-weight:600}.f67P4a_dialogBody{color:var(--dsw-alias-label-secondary,#59636e);margin:0;font-size:13px;line-height:1.5}.f67P4a_dialogActions{justify-content:flex-end;gap:8px;margin-top:4px;display:flex}";
		const tagId = "dsh-skills-manager/SkillsPanel.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-skills-manager";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var SkillsPanel_module_css_default = {
			"badgeNeutral": "f67P4a_badgeNeutral",
			"badgeSuccess": "f67P4a_badgeSuccess",
			"badgeWarn": "f67P4a_badgeWarn",
			"bannerSuccess": "f67P4a_bannerSuccess",
			"button": "f67P4a_button",
			"card": "f67P4a_card",
			"cardBody": "f67P4a_cardBody",
			"cardTitle": "f67P4a_cardTitle",
			"chip": "f67P4a_chip",
			"dialog": "f67P4a_dialog",
			"dialogActions": "f67P4a_dialogActions",
			"dialogBackdrop": "f67P4a_dialogBackdrop",
			"dialogBody": "f67P4a_dialogBody",
			"dialogTitle": "f67P4a_dialogTitle",
			"dirBar": "f67P4a_dirBar",
			"dirCode": "f67P4a_dirCode",
			"dirLabel": "f67P4a_dirLabel",
			"errorBox": "f67P4a_errorBox",
			"header": "f67P4a_header",
			"hintBox": "f67P4a_hintBox",
			"link": "f67P4a_link",
			"list": "f67P4a_list",
			"metaRow": "f67P4a_metaRow",
			"metaSource": "f67P4a_metaSource",
			"primaryButton": "f67P4a_primaryButton",
			"quickRow": "f67P4a_quickRow",
			"root": "f67P4a_root",
			"searchForm": "f67P4a_searchForm",
			"searchInput": "f67P4a_searchInput",
			"secondaryButton": "f67P4a_secondaryButton",
			"skillActions": "f67P4a_skillActions",
			"skillCard": "f67P4a_skillCard",
			"skillDesc": "f67P4a_skillDesc",
			"skillHead": "f67P4a_skillHead",
			"skillName": "f67P4a_skillName",
			"skillNameRow": "f67P4a_skillNameRow",
			"subtitle": "f67P4a_subtitle",
			"tab": "f67P4a_tab",
			"tabActive": "f67P4a_tabActive",
			"tabGroup": "f67P4a_tabGroup",
			"tabs": "f67P4a_tabs",
			"title": "f67P4a_title",
			"titleRow": "f67P4a_titleRow",
			"toolbar": "f67P4a_toolbar"
		};
		// src/client/SkillsPanel.tsx
		const QUICK_QUERIES = [
			"react",
			"typescript",
			"testing",
			"python",
			"docker"
		];
		function formatInstalls(count) {
			if (count >= 1e6) return `${(count / 1e6).toFixed(1)}M`;
			if (count >= 1e3) return `${(count / 1e3).toFixed(1)}K`;
			return String(count);
		}
		function SkillsPanel({ t, apiBase = "/dsh-skills-manager" }) {
			const [activeTab, setActiveTab] = (0, react.useState)("browse");
			const [health, setHealth] = (0, react.useState)(null);
			const [healthLoading, setHealthLoading] = (0, react.useState)(true);
			const [healthError, setHealthError] = (0, react.useState)(null);
			const [query, setQuery] = (0, react.useState)("");
			const [lastSearchedQuery, setLastSearchedQuery] = (0, react.useState)(null);
			const [searchResults, setSearchResults] = (0, react.useState)([]);
			const [searching, setSearching] = (0, react.useState)(false);
			const [searchHint, setSearchHint] = (0, react.useState)(null);
			const [searchError, setSearchError] = (0, react.useState)(null);
			const [managedSkills, setManagedSkills] = (0, react.useState)([]);
			const [installedLoading, setInstalledLoading] = (0, react.useState)(false);
			const [installedError, setInstalledError] = (0, react.useState)(null);
			const [installingId, setInstallingId] = (0, react.useState)(null);
			const [actionSuccess, setActionSuccess] = (0, react.useState)(null);
			const [actionError, setActionError] = (0, react.useState)(null);
			const [pendingOverwrite, setPendingOverwrite] = (0, react.useState)(null);
			const managedByCatalogId = (0, react.useMemo)(() => new Map(managedSkills.map((item) => [item.catalogId, item])), [managedSkills]);
			const loadHealth = (0, react.useCallback)(async () => {
				setHealthLoading(true);
				setHealthError(null);
				try {
					const response = await fetch(`${apiBase}/health`, {
						method: "GET",
						headers: { accept: "application/json" }
					});
					if (!response.ok) throw new Error(`HTTP ${response.status}`);
					const data = await response.json();
					setHealth(data);
				} catch {
					setHealth(null);
					setHealthError(t("healthError"));
				} finally {
					setHealthLoading(false);
				}
			}, [apiBase, t]);
			const loadInstalled = (0, react.useCallback)(async (options) => {
				setInstalledLoading(true);
				if (!options?.silentError) setInstalledError(null);
				try {
					const response = await fetch(`${apiBase}/installed`, {
						method: "GET",
						headers: { accept: "application/json" }
					});
					if (!response.ok) throw new Error(`HTTP ${response.status}`);
					const data = await response.json();
					setManagedSkills(Array.isArray(data.skills) ? data.skills : []);
					setInstalledError(null);
				} catch {
					if (!options?.silentError) setInstalledError(t("installedErrorFallback"));
				} finally {
					setInstalledLoading(false);
				}
			}, [apiBase, t]);
			(0, react.useEffect)(() => {
				loadHealth();
				loadInstalled({ silentError: true });
			}, [loadHealth, loadInstalled]);
			const runSearch = (0, react.useCallback)(async (rawQuery) => {
				const trimmed = rawQuery.trim();
				setSearchHint(null);
				setSearchError(null);
				setActionError(null);
				setActionSuccess(null);
				if (trimmed.length < 2) {
					setSearchHint(t("queryTooShort"));
					return;
				}
				setSearching(true);
				setLastSearchedQuery(trimmed);
				try {
					const response = await fetch(`${apiBase}/search?q=${encodeURIComponent(trimmed)}&limit=15`, {
						method: "GET",
						headers: { accept: "application/json" }
					});
					if (!response.ok) {
						const errBody = await response.json().catch(() => ({}));
						if (errBody.code === "QUERY_TOO_SHORT") {
							setSearchHint(t("queryTooShort"));
							return;
						}
						setSearchError(errBody.error || t("searchErrorFallback"));
						return;
					}
					const data = await response.json();
					setSearchResults(data.skills);
				} catch {
					setSearchError(t("searchErrorFallback"));
				} finally {
					setSearching(false);
				}
			}, [apiBase, t]);
			const performInstall = (0, react.useCallback)(async (skill, overwrite) => {
				setInstallingId(skill.catalogId);
				setActionError(null);
				setActionSuccess(null);
				try {
					const response = await fetch(`${apiBase}/install`, {
						method: "POST",
						headers: {
							"content-type": "application/json",
							accept: "application/json"
						},
						body: JSON.stringify({
							catalogId: skill.catalogId,
							name: skill.name,
							description: skill.description,
							source: skill.source,
							installs: skill.installs,
							url: skill.url,
							overwrite
						})
					});
					const payload = await response.json().catch(() => ({}));
					if (response.status === 409 && payload.code === "ALREADY_INSTALLED" && !overwrite) {
						setPendingOverwrite({
							skill,
							message: payload.error
						});
						return;
					}
					if (!response.ok) {
						setActionError(payload.error || t("installErrorFallback"));
						return;
					}
					setPendingOverwrite(null);
					setActionSuccess(`${t("installSuccessPrefix")}: ${payload.skill.localSkillName}`);
					await loadInstalled({ silentError: true });
				} catch {
					setActionError(t("installErrorFallback"));
				} finally {
					setInstallingId(null);
				}
			}, [
				apiBase,
				loadInstalled,
				t
			]);
			const handleInstallClick = (skill) => {
				if (managedByCatalogId.has(skill.catalogId)) {
					setPendingOverwrite({ skill });
					return;
				}
				performInstall(skill, false);
			};
			const handleSubmit = (event) => {
				event.preventDefault();
				runSearch(query);
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: SkillsPanel_module_css_default.root,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: SkillsPanel_module_css_default.header,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
							className: SkillsPanel_module_css_default.titleRow,
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
								className: SkillsPanel_module_css_default.title,
								children: t("title")
							})
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: SkillsPanel_module_css_default.subtitle,
							children: t("subtitle")
						})]
					}),
					healthLoading && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: SkillsPanel_module_css_default.dirBar,
						children: t("loadingHealth")
					}),
					!healthLoading && healthError && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: SkillsPanel_module_css_default.errorBox,
						role: "alert",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: healthError }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: SkillsPanel_module_css_default.button,
							onClick: () => void loadHealth(),
							children: t("retry")
						})]
					}),
					!healthLoading && health && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: SkillsPanel_module_css_default.dirBar,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: SkillsPanel_module_css_default.dirLabel,
							children: [t("skillDirLabel"), ":"]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", {
							className: SkillsPanel_module_css_default.dirCode,
							children: health.skillDir
						})]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: SkillsPanel_module_css_default.tabs,
						role: "tablist",
						"aria-label": t("title"),
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: SkillsPanel_module_css_default.tabGroup,
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								role: "tab",
								"aria-selected": activeTab === "browse",
								className: `${SkillsPanel_module_css_default.tab} ${activeTab === "browse" ? SkillsPanel_module_css_default.tabActive : ""}`,
								onClick: () => setActiveTab("browse"),
								children: t("tabBrowse")
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
								type: "button",
								role: "tab",
								"aria-selected": activeTab === "installed",
								className: `${SkillsPanel_module_css_default.tab} ${activeTab === "installed" ? SkillsPanel_module_css_default.tabActive : ""}`,
								onClick: () => {
									setActiveTab("installed");
									loadInstalled();
								},
								children: [t("tabInstalled"), managedSkills.length > 0 ? ` (${managedSkills.length})` : ""]
							})]
						})
					}),
					actionSuccess && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: SkillsPanel_module_css_default.bannerSuccess,
						role: "status",
						children: actionSuccess
					}),
					actionError && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: SkillsPanel_module_css_default.errorBox,
						role: "alert",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: actionError })
					}),
					activeTab === "browse" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						role: "tabpanel",
						className: SkillsPanel_module_css_default.list,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
								className: SkillsPanel_module_css_default.searchForm,
								onSubmit: handleSubmit,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									type: "search",
									className: SkillsPanel_module_css_default.searchInput,
									value: query,
									onChange: (event) => setQuery(event.target.value),
									placeholder: t("searchPlaceholder"),
									"aria-label": t("searchPlaceholder")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "submit",
									className: SkillsPanel_module_css_default.primaryButton,
									disabled: searching,
									children: searching ? t("searching") : t("searchButton")
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SkillsPanel_module_css_default.quickRow,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: t("quickSearchLabel") }), QUICK_QUERIES.map((keyword) => /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: SkillsPanel_module_css_default.chip,
									onClick: () => {
										setQuery(keyword);
										runSearch(keyword);
									},
									children: keyword
								}, keyword))]
							}),
							searchHint && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: SkillsPanel_module_css_default.hintBox,
								children: searchHint
							}),
							searchError && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SkillsPanel_module_css_default.errorBox,
								role: "alert",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: searchError }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: SkillsPanel_module_css_default.button,
									onClick: () => void runSearch(lastSearchedQuery ?? query),
									children: t("retry")
								})]
							}),
							searching && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: SkillsPanel_module_css_default.card,
								children: t("searching")
							}),
							!searching && !searchError && lastSearchedQuery === null && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SkillsPanel_module_css_default.card,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: SkillsPanel_module_css_default.cardTitle,
									children: t("searchIdleTitle")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: SkillsPanel_module_css_default.cardBody,
									children: t("searchIdleBody")
								})]
							}),
							!searching && !searchError && lastSearchedQuery !== null && searchResults.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SkillsPanel_module_css_default.card,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: SkillsPanel_module_css_default.cardTitle,
									children: t("searchEmptyTitle")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: SkillsPanel_module_css_default.cardBody,
									children: t("searchEmptyBody")
								})]
							}),
							!searching && !searchError && searchResults.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: SkillsPanel_module_css_default.list,
								children: searchResults.map((skill) => {
									const isManaged = managedByCatalogId.has(skill.catalogId);
									const isBusy = installingId === skill.catalogId;
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
										className: SkillsPanel_module_css_default.skillCard,
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: SkillsPanel_module_css_default.skillHead,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
													className: SkillsPanel_module_css_default.skillNameRow,
													children: [
														/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
															className: SkillsPanel_module_css_default.skillName,
															children: skill.name
														}),
														isManaged && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															className: SkillsPanel_module_css_default.badgeSuccess,
															children: t("installedBadge")
														}),
														skill.sourceAvailability === "unavailable" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
															className: SkillsPanel_module_css_default.badgeWarn,
															children: t("sourceUnavailableBadge")
														})
													]
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
													className: SkillsPanel_module_css_default.skillActions,
													children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: isManaged ? SkillsPanel_module_css_default.secondaryButton : SkillsPanel_module_css_default.primaryButton,
														disabled: isBusy,
														onClick: () => handleInstallClick(skill),
														children: isBusy ? t("installingButton") : isManaged ? t("reinstallButton") : t("installButton")
													})
												})]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
												className: SkillsPanel_module_css_default.skillDesc,
												children: skill.description || t("noDescription")
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: SkillsPanel_module_css_default.metaRow,
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: SkillsPanel_module_css_default.metaSource,
														children: skill.source
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", { children: [
														formatInstalls(skill.installs),
														" ",
														t("installsSuffix")
													] }),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
														className: SkillsPanel_module_css_default.link,
														href: skill.url,
														target: "_blank",
														rel: "noopener noreferrer",
														children: t("openOnSkillsSh")
													})
												]
											})
										]
									}, skill.catalogId);
								})
							})
						]
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						role: "tabpanel",
						className: SkillsPanel_module_css_default.list,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SkillsPanel_module_css_default.toolbar,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
									className: SkillsPanel_module_css_default.subtitle,
									children: t("tabInstalled")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: SkillsPanel_module_css_default.secondaryButton,
									disabled: installedLoading,
									onClick: () => void loadInstalled(),
									children: t("refreshButton")
								})]
							}),
							installedLoading && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: SkillsPanel_module_css_default.card,
								children: t("installedLoading")
							}),
							!installedLoading && installedError && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SkillsPanel_module_css_default.errorBox,
								role: "alert",
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", { children: installedError }), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: SkillsPanel_module_css_default.button,
									onClick: () => void loadInstalled(),
									children: t("retry")
								})]
							}),
							!installedLoading && !installedError && managedSkills.length === 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: SkillsPanel_module_css_default.card,
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: SkillsPanel_module_css_default.cardTitle,
									children: t("installedEmptyTitle")
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: SkillsPanel_module_css_default.cardBody,
									children: t("installedEmptyBody")
								})]
							}),
							!installedLoading && !installedError && managedSkills.length > 0 && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: SkillsPanel_module_css_default.list,
								children: managedSkills.map((skill) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
									className: SkillsPanel_module_css_default.skillCard,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: SkillsPanel_module_css_default.skillHead,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: SkillsPanel_module_css_default.skillNameRow,
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
														className: SkillsPanel_module_css_default.skillName,
														children: skill.name
													}),
													skill.discoverableByDsh ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: SkillsPanel_module_css_default.badgeSuccess,
														children: t("discoverableBadge")
													}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: SkillsPanel_module_css_default.badgeWarn,
														children: t("notDiscoverableBadge")
													}),
													skill.frontmatterNormalized && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
														className: SkillsPanel_module_css_default.badgeNeutral,
														children: t("normalizedNote")
													})
												]
											})
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
											className: SkillsPanel_module_css_default.skillDesc,
											children: skill.description || t("noDescription")
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: SkillsPanel_module_css_default.metaRow,
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: SkillsPanel_module_css_default.metaSource,
													children: [
														t("localDirLabel"),
														": ",
														skill.localSkillName
													]
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: SkillsPanel_module_css_default.metaSource,
													children: skill.source
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
													className: SkillsPanel_module_css_default.metaSource,
													children: [
														t("hashLabel"),
														": ",
														skill.installedHash.slice(0, 12)
													]
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("a", {
													className: SkillsPanel_module_css_default.link,
													href: skill.url,
													target: "_blank",
													rel: "noopener noreferrer",
													children: t("openOnSkillsSh")
												})
											]
										})
									]
								}, skill.localSkillName))
							})
						]
					}),
					pendingOverwrite && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
						className: SkillsPanel_module_css_default.dialogBackdrop,
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: SkillsPanel_module_css_default.dialog,
							role: "dialog",
							"aria-modal": "true",
							"aria-labelledby": "confirm-overwrite-title",
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("h3", {
									id: "confirm-overwrite-title",
									className: SkillsPanel_module_css_default.dialogTitle,
									children: [
										t("overwriteConfirmTitle"),
										": ",
										pendingOverwrite.skill.name
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: SkillsPanel_module_css_default.dialogBody,
									children: pendingOverwrite.message || t("overwriteConfirmBody")
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: SkillsPanel_module_css_default.dialogActions,
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: SkillsPanel_module_css_default.secondaryButton,
										disabled: installingId !== null,
										onClick: () => setPendingOverwrite(null),
										children: t("cancelButton")
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
										type: "button",
										className: SkillsPanel_module_css_default.primaryButton,
										disabled: installingId !== null,
										onClick: () => void performInstall(pendingOverwrite.skill, true),
										children: installingId !== null ? t("installingButton") : t("confirmOverwriteButton")
									})]
								})
							]
						})
					})
				]
			});
		}
		// src/client/index.ts
		const name = "dsh-skills-manager";
		const inject = ["slots", "locale"];
		const NS = "dsh-skills-manager";
		const SECTION_ID = "skills-manager";
		function SkillsIcon({ size = 16 }) {
			return (0, react.createElement)("svg", {
				width: size,
				height: size,
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: 1.8,
				strokeLinecap: "round",
				strokeLinejoin: "round",
				"aria-hidden": "true"
			}, (0, react.createElement)("path", { d: "M12 3l7 4v10l-7 4-7-4V7l7-4z" }), (0, react.createElement)("path", { d: "M12 12l7-4" }), (0, react.createElement)("path", { d: "M12 12v9" }), (0, react.createElement)("path", { d: "M12 12L5 8" }));
		}
		function LocalizedSkillsPanel({ locale, t }) {
			(0, react.useSyncExternalStore)((cb) => locale.subscribe(cb), () => {
				const snap = locale.getSnapshot();
				return `${snap.active}:${snap.revision ?? 0}`;
			});
			return (0, react.createElement)(SkillsPanel, { t });
		}
		function apply(ctx) {
			try {
				ctx.effect(() => ctx.locale.register(NS, {
					zh,
					en
				}), "dsh-skills-manager: locales");
				const t = ctx.locale.bind(NS);
				ctx.slots.inject("settings.section.icon", () => ctx.slots.register({
					name: "settings.section.icon",
					id: SECTION_ID
				}, (ownerProps = {}) => (0, react.createElement)(SkillsIcon, { size: ownerProps.size ?? 16 })));
				ctx.slots.inject("settings.section", () => ctx.slots.register({
					name: "settings.section",
					id: SECTION_ID,
					order: 45,
					label: () => t("nav"),
					locale: NS,
					inject: () => ({ t })
				}, () => (0, react.createElement)(LocalizedSkillsPanel, {
					locale: ctx.locale,
					t
				})));
			} catch (error) {
				console.error("[dsh-skills-manager] failed to mount settings client entry:", error);
			}
		}
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});
