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
			installedPlaceholderTitle: "Managed Skills",
			installedPlaceholderBody: "Installed skills managed by this plugin will appear here in Slice 3."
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
			installedPlaceholderTitle: "插件管理的本机技能",
			installedPlaceholderBody: "通过本插件安装的技能列表将在 Slice 3 接入。"
		};
		// \0dsh-css:src/client/SkillsPanel.module.css.mjs
		const css = ".f67P4a_root{color:var(--dsw-alias-label-primary,#1f2328);font-family:var(--dsh-font-family-text,system-ui, -apple-system, sans-serif);flex-direction:column;gap:16px;padding:4px 0 24px;display:flex}.f67P4a_header{flex-direction:column;gap:6px;display:flex}.f67P4a_titleRow{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;display:flex}.f67P4a_title{color:var(--dsw-alias-label-primary,#1f2328);margin:0;font-size:18px;font-weight:600;line-height:1.3}.f67P4a_subtitle{color:var(--dsw-alias-label-secondary,#59636e);margin:0;font-size:13px;line-height:1.5}.f67P4a_dirBar{background:var(--dsw-alias-bg-layer-2,#7f7f7f14);border:1px solid var(--dsw-alias-border-l2,#7f7f7f33);border-radius:8px;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 12px;font-size:12px;display:flex}.f67P4a_dirLabel{color:var(--dsw-alias-label-secondary,#59636e);font-weight:600}.f67P4a_dirCode{font-family:var(--dsh-font-family-code,ui-monospace, SFMono-Regular, Menlo, monospace);color:var(--dsw-alias-label-primary,#1f2328);word-break:break-all}.f67P4a_tabs{border-bottom:1px solid var(--dsw-alias-border-l2,#7f7f7f33);align-items:center;gap:6px;padding-bottom:8px;display:inline-flex}.f67P4a_tab{-webkit-appearance:none;appearance:none;cursor:pointer;color:var(--dsw-alias-label-secondary,#59636e);background:0 0;border:1px solid #0000;border-radius:8px;padding:6px 14px;font-size:13px;font-weight:500;transition:background .12s,color .12s,border-color .12s}.f67P4a_tab:hover{background:var(--dsw-alias-interactive-bg-hover,#7f7f7f1a);color:var(--dsw-alias-label-primary,#1f2328)}.f67P4a_tabActive{background:var(--dsw-alias-button-ghost-active-fill,#3b82f61f);border-color:var(--dsw-alias-button-ghost-active-border,#3b82f659);color:var(--dsw-alias-brand-text,#2563eb)}.f67P4a_searchForm{align-items:center;gap:8px;display:flex}.f67P4a_searchInput{border:1px solid var(--dsw-alias-border-l3,#7f7f7f52);background:var(--dsw-alias-bg-layer-1,transparent);min-width:0;color:var(--dsw-alias-label-primary,#1f2328);border-radius:8px;outline:none;flex:1;padding:9px 12px;font-size:13px}.f67P4a_searchInput:focus{border-color:var(--dsw-alias-border-selected,#2563eb)}.f67P4a_primaryButton{-webkit-appearance:none;appearance:none;cursor:pointer;background:var(--dsw-alias-button-primary-fill,#2563eb);color:var(--dsw-alias-label-on-color,#fff);white-space:nowrap;border:1px solid #0000;border-radius:8px;padding:8px 16px;font-size:13px;font-weight:500}.f67P4a_primaryButton:hover:not(:disabled){background:var(--dsw-alias-button-primary-hover,#1d4ed8)}.f67P4a_primaryButton:disabled{opacity:.6;cursor:not-allowed}.f67P4a_quickRow{color:var(--dsw-alias-label-secondary,#59636e);flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;display:flex}.f67P4a_chip{-webkit-appearance:none;appearance:none;border:1px solid var(--dsw-alias-border-l2,#7f7f7f40);cursor:pointer;background:var(--dsw-alias-bg-layer-2,#7f7f7f14);color:var(--dsw-alias-label-primary,#1f2328);border-radius:999px;padding:3px 10px;font-size:12px}.f67P4a_chip:hover{background:var(--dsw-alias-interactive-bg-hover,#7f7f7f29)}.f67P4a_list{flex-direction:column;gap:10px;display:flex}.f67P4a_skillCard{background:var(--dsw-alias-card-fill,#7f7f7f0a);border:1px solid var(--dsw-alias-border-l2,#7f7f7f33);border-radius:10px;flex-direction:column;gap:8px;padding:14px 16px;display:flex}.f67P4a_skillHead{justify-content:space-between;align-items:flex-start;gap:12px;display:flex}.f67P4a_skillNameRow{flex-wrap:wrap;align-items:center;gap:8px;display:flex}.f67P4a_skillName{color:var(--dsw-alias-label-primary,#1f2328);margin:0;font-size:14px;font-weight:600}.f67P4a_skillDesc{color:var(--dsw-alias-label-secondary,#59636e);margin:0;font-size:13px;line-height:1.5}.f67P4a_metaRow{color:var(--dsw-alias-label-tertiary,#6b7280);flex-wrap:wrap;align-items:center;gap:12px;font-size:12px;display:flex}.f67P4a_metaSource{font-family:var(--dsh-font-family-code,ui-monospace, SFMono-Regular, Menlo, monospace)}.f67P4a_link{color:var(--dsw-alias-brand-text,#2563eb);font-weight:500;text-decoration:none}.f67P4a_link:hover{text-decoration:underline}.f67P4a_badgeWarn{background:var(--dsw-alias-state-warn-secondary,#d9770624);color:var(--dsw-alias-state-warn-label,#b45309);border-radius:999px;align-items:center;padding:2px 8px;font-size:11px;font-weight:500;display:inline-flex}.f67P4a_card{background:var(--dsw-alias-card-fill,#7f7f7f0a);border:1px solid var(--dsw-alias-border-l2,#7f7f7f33);border-radius:10px;padding:16px}.f67P4a_cardTitle{margin:0 0 6px;font-size:14px;font-weight:600}.f67P4a_cardBody{color:var(--dsw-alias-label-secondary,#59636e);margin:0;font-size:13px;line-height:1.5}.f67P4a_hintBox{background:var(--dsw-alias-state-warn-secondary,#d977061f);border:1px solid var(--dsw-alias-state-warn-primary,#d9770659);color:var(--dsw-alias-state-warn-label,#b45309);border-radius:8px;padding:10px 12px;font-size:13px}.f67P4a_errorBox{background:var(--dsw-alias-state-error-secondary,#dc26261a);border:1px solid var(--dsw-alias-state-error-primary,#dc262666);color:var(--dsw-alias-state-error-primary,#dc2626);border-radius:8px;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;font-size:13px;display:flex}.f67P4a_button{-webkit-appearance:none;appearance:none;border:1px solid var(--dsw-alias-border-l3,#7f7f7f4d);cursor:pointer;background:var(--dsw-alias-button-elevated-fill,transparent);color:inherit;border-radius:7px;padding:6px 12px;font-size:12px;font-weight:500}";
		const tagId = "dsh-skills-manager/SkillsPanel.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-skills-manager";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var SkillsPanel_module_css_default = {
			"badgeWarn": "f67P4a_badgeWarn",
			"button": "f67P4a_button",
			"card": "f67P4a_card",
			"cardBody": "f67P4a_cardBody",
			"cardTitle": "f67P4a_cardTitle",
			"chip": "f67P4a_chip",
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
			"skillCard": "f67P4a_skillCard",
			"skillDesc": "f67P4a_skillDesc",
			"skillHead": "f67P4a_skillHead",
			"skillName": "f67P4a_skillName",
			"skillNameRow": "f67P4a_skillNameRow",
			"subtitle": "f67P4a_subtitle",
			"tab": "f67P4a_tab",
			"tabActive": "f67P4a_tabActive",
			"tabs": "f67P4a_tabs",
			"title": "f67P4a_title",
			"titleRow": "f67P4a_titleRow"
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
			(0, react.useEffect)(() => {
				loadHealth();
			}, [loadHealth]);
			const runSearch = (0, react.useCallback)(async (rawQuery) => {
				const trimmed = rawQuery.trim();
				setSearchHint(null);
				setSearchError(null);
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
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: SkillsPanel_module_css_default.tabs,
						role: "tablist",
						"aria-label": t("title"),
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": activeTab === "browse",
							className: `${SkillsPanel_module_css_default.tab} ${activeTab === "browse" ? SkillsPanel_module_css_default.tabActive : ""}`,
							onClick: () => setActiveTab("browse"),
							children: t("tabBrowse")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							role: "tab",
							"aria-selected": activeTab === "installed",
							className: `${SkillsPanel_module_css_default.tab} ${activeTab === "installed" ? SkillsPanel_module_css_default.tabActive : ""}`,
							onClick: () => setActiveTab("installed"),
							children: t("tabInstalled")
						})]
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
								children: searchResults.map((skill) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("article", {
									className: SkillsPanel_module_css_default.skillCard,
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: SkillsPanel_module_css_default.skillHead,
											children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: SkillsPanel_module_css_default.skillNameRow,
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
													className: SkillsPanel_module_css_default.skillName,
													children: skill.name
												}), skill.sourceAvailability === "unavailable" && /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: SkillsPanel_module_css_default.badgeWarn,
													children: t("sourceUnavailableBadge")
												})]
											})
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
								}, skill.catalogId))
							})
						]
					}) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: SkillsPanel_module_css_default.card,
						role: "tabpanel",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: SkillsPanel_module_css_default.cardTitle,
							children: t("installedPlaceholderTitle")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: SkillsPanel_module_css_default.cardBody,
							children: t("installedPlaceholderBody")
						})]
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
