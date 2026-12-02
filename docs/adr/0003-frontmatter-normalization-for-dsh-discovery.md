# Normalize SKILL.md frontmatter on install for guaranteed DSH discovery

DSH's `@deepseek-ai/dsh-skill-filesystem` silently ignores any `SKILL.md` whose YAML frontmatter is missing, lacks a non-empty `description`, or uses a `name` that fails `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`. During installation and updates, we validate `SKILL.md` and normalize its frontmatter when needed (converting `name` to a valid kebab-case **Local Skill Name** and filling a missing `description` from the **Catalog Skill** metadata), while recording the unmodified upstream **Content Hash** in the **State Manifest** for accurate update detection.

## Considered Options

- **Write upstream `SKILL.md` verbatim and only warn on invalid frontmatter**: Rejected because users installing a skill from Skills.sh expect DSH to discover and load it immediately, and silent discovery drops feel like broken installations.

## Consequences

- Every skill installed through the plugin is immediately discoverable by DSH's filesystem watcher.
- Update comparisons rely on the upstream **Content Hash** persisted in `manifest.json` rather than re-hashing the normalized local `SKILL.md`, preventing perpetual false-positive update notices.
