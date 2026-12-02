# Confine all mutations, manifest, staging, and backups inside the Skill Directory

Every file write, temporary staging directory, rollback backup, manifest update, and removal executed by this plugin happens strictly inside the resolved DSH **Skill Directory** (`$DSH_HOME/skills`). Plugin state lives under `$DSH_HOME/skills/.skills-manager/` (`manifest.json`, `staging/`, and `backups/`).

## Considered Options

- **Store manifest under `$DSH_HOME/dsh-skills-manager.json` and stage in `os.tmpdir()`**: Rejected because the plugin contract forbids writes, updates, or deletes outside the DSH **Skill Directory**, and cross-filesystem `rename` from `/tmp` can fail with `EXDEV`.

## Consequences

- `@deepseek-ai/dsh-skill-filesystem` scans depth-1 directories for `SKILL.md` and top-level `.md` files. Because `.skills-manager/` has no `SKILL.md` at depth 1 and Chokidar watches at `depth: 1`, DSH ignores `.skills-manager/` cleanly while automatically discovering sibling installed skill folders.
- Every relative file path in a downloaded **Snapshot** is validated against path traversal, absolute paths, backslashes, null bytes, and post-resolution `realpath` containment before touching disk.
- Atomic updates move the previous skill folder into `.skills-manager/backups/` before moving the staged folder into place, restoring the backup if activation or manifest persistence fails.
