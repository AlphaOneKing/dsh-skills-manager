# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root.
- **`docs/adr/`**: read ADRs that touch the area you're about to work in.

## File structure

Single-context repo:

```
/
├── GLOSSARY.md
├── docs/
│   ├── agents/
│   └── adr/
│       ├── 0001-skills-sh-only-data-source.md
│       ├── 0002-skills-dir-confinement-and-atomic-state.md
│       ├── 0003-frontmatter-normalization-for-dsh-discovery.md
│       └── 0004-prebuilt-artifacts-for-zero-config-dsh-install.md
└── src/
```

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a PR, a test name, or a code symbol), use the term as defined in `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

## Flag ADR conflicts

If a change contradicts an existing ADR, surface it explicitly and supersede the ADR rather than silently overriding it.
