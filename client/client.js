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
			browsePlaceholderTitle: "Ready to search Skills.sh",
			browsePlaceholderBody: "Keyword search and skill cards will connect here in Slice 2.",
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
			browsePlaceholderTitle: "已连接到 Skills.sh 技能管理宿主",
			browsePlaceholderBody: "关键词搜索与技能浏览卡片将在 Slice 2 接入。",
			installedPlaceholderTitle: "插件管理的本机技能",
			installedPlaceholderBody: "通过本插件安装的技能列表将在 Slice 3 接入。"
		};
		// \0dsh-css:src/client/SkillsPanel.module.css.mjs
		const css = ".f67P4a_root{color:var(--dsw-alias-label-primary,#1f2328);font-family:var(--dsh-font-family-text,system-ui, -apple-system, sans-serif);flex-direction:column;gap:16px;padding:4px 0 24px;display:flex}.f67P4a_header{flex-direction:column;gap:6px;display:flex}.f67P4a_titleRow{flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;display:flex}.f67P4a_title{color:var(--dsw-alias-label-primary,#1f2328);margin:0;font-size:18px;font-weight:600;line-height:1.3}.f67P4a_subtitle{color:var(--dsw-alias-label-secondary,#59636e);margin:0;font-size:13px;line-height:1.5}.f67P4a_dirBar{background:var(--dsw-alias-bg-layer-2,#7f7f7f14);border:1px solid var(--dsw-alias-border-l2,#7f7f7f33);border-radius:8px;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 12px;font-size:12px;display:flex}.f67P4a_dirLabel{color:var(--dsw-alias-label-secondary,#59636e);font-weight:600}.f67P4a_dirCode{font-family:var(--dsh-font-family-code,ui-monospace, SFMono-Regular, Menlo, monospace);color:var(--dsw-alias-label-primary,#1f2328);word-break:break-all}.f67P4a_tabs{border-bottom:1px solid var(--dsw-alias-border-l2,#7f7f7f33);align-items:center;gap:6px;padding-bottom:8px;display:inline-flex}.f67P4a_tab{-webkit-appearance:none;appearance:none;cursor:pointer;color:var(--dsw-alias-label-secondary,#59636e);background:0 0;border:1px solid #0000;border-radius:8px;padding:6px 14px;font-size:13px;font-weight:500;transition:background .12s,color .12s,border-color .12s}.f67P4a_tab:hover{background:var(--dsw-alias-interactive-bg-hover,#7f7f7f1a);color:var(--dsw-alias-label-primary,#1f2328)}.f67P4a_tabActive{background:var(--dsw-alias-button-ghost-active-fill,#3b82f61f);border-color:var(--dsw-alias-button-ghost-active-border,#3b82f659);color:var(--dsw-alias-brand-text,#2563eb)}.f67P4a_card{background:var(--dsw-alias-card-fill,#7f7f7f0a);border:1px solid var(--dsw-alias-border-l2,#7f7f7f33);border-radius:10px;padding:16px}.f67P4a_cardTitle{margin:0 0 6px;font-size:14px;font-weight:600}.f67P4a_cardBody{color:var(--dsw-alias-label-secondary,#59636e);margin:0;font-size:13px;line-height:1.5}.f67P4a_errorBox{background:var(--dsw-alias-state-error-secondary,#dc26261a);border:1px solid var(--dsw-alias-state-error-primary,#dc262666);color:var(--dsw-alias-state-error-primary,#dc2626);border-radius:8px;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;font-size:13px;display:flex}.f67P4a_button{-webkit-appearance:none;appearance:none;border:1px solid var(--dsw-alias-border-l3,#7f7f7f4d);cursor:pointer;background:var(--dsw-alias-button-elevated-fill,transparent);color:inherit;border-radius:7px;padding:6px 12px;font-size:12px;font-weight:500}";
		const tagId = "dsh-skills-manager/SkillsPanel.module.css";
		if (typeof document !== "undefined" && document.querySelector("style[data-plugin-css=" + JSON.stringify(tagId) + "]") === null) {
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-skills-manager";
			tag.dataset.pluginCss = tagId;
			tag.textContent = css;
			document.head.appendChild(tag);
		}
		var SkillsPanel_module_css_default = {
			"button": "f67P4a_button",
			"card": "f67P4a_card",
			"cardBody": "f67P4a_cardBody",
			"cardTitle": "f67P4a_cardTitle",
			"dirBar": "f67P4a_dirBar",
			"dirCode": "f67P4a_dirCode",
			"dirLabel": "f67P4a_dirLabel",
			"errorBox": "f67P4a_errorBox",
			"header": "f67P4a_header",
			"root": "f67P4a_root",
			"subtitle": "f67P4a_subtitle",
			"tab": "f67P4a_tab",
			"tabActive": "f67P4a_tabActive",
			"tabs": "f67P4a_tabs",
			"title": "f67P4a_title",
			"titleRow": "f67P4a_titleRow"
		};
		// src/client/SkillsPanel.tsx
		function SkillsPanel({ t, apiBase = "/dsh-skills-manager" }) {
			const [activeTab, setActiveTab] = (0, react.useState)("browse");
			const [health, setHealth] = (0, react.useState)(null);
			const [healthLoading, setHealthLoading] = (0, react.useState)(true);
			const [healthError, setHealthError] = (0, react.useState)(null);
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
						className: SkillsPanel_module_css_default.card,
						role: "tabpanel",
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
							className: SkillsPanel_module_css_default.cardTitle,
							children: t("browsePlaceholderTitle")
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
							className: SkillsPanel_module_css_default.cardBody,
							children: t("browsePlaceholderBody")
						})]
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
