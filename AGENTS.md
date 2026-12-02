# AGENTS.md

## Agent skills

- Issue tracker: [docs/agents/issue-tracker.md](docs/agents/issue-tracker.md)
- Triage labels: [docs/agents/triage-labels.md](docs/agents/triage-labels.md)
- Domain docs: [docs/agents/domain.md](docs/agents/domain.md)

## Repository overview

`dsh-skills-manager` is a DeepSeek Harness (DSH) plugin that lets users search, inspect, install, update, and uninstall skills from [Skills.sh](https://www.skills.sh/) directly inside the DSH WebUI Settings dialog, without modifying DSH source code.

## Coding standards

1. **Data-source boundary**: All online requests must target `https://www.skills.sh/` only (search, detail metadata, snapshot download). Never fall back to GitHub APIs or third-party mirrors.
2. **Filesystem confinement**: Every write, staging directory, backup, manifest update, and deletion must be strictly confined inside the resolved **Skill Directory** (`$DSH_HOME/skills`). Reject path traversal, absolute paths, null bytes, backslash tricks, and symlinks resolving outside the root.
3. **Explicit user confirmation**: Overwrite installation, update execution, and uninstallation require explicit user confirmation before mutating disk state.
4. **Test at seams**: Drive behavior via TDD against public module seams (`SkillsShClient`, `SkillStore`, HTTP route handlers, and React panel flows) rather than testing private helpers or mocking internals.
5. **Prebuilt bundle parity**: Keep committed `lib/` and `client/client.js` artifacts strictly synchronized with `src/` so `dsh plugin add github:AlphaOneKing/dsh-skills-manager` succeeds without requiring pnpm build-script exemptions.
6. **TypeScript strictness**: Keep `npm run typecheck`, `npm run build`, and `npm test` green before opening or updating any PR.
