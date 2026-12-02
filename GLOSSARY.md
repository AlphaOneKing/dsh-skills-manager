# DSH Skills Manager

The domain of discovering, installing, tracking, updating, and uninstalling remote skills inside a local DeepSeek Harness (DSH) installation.

## Language

### Remote catalog

**Catalog Skill**:
A skill entry listed on Skills.sh with a **Catalog ID**, display name, description, **Skill Source**, install count, and Skills.sh page URL.
_Avoid_: Remote item, store entry, plugin

**Catalog ID**:
The canonical slash-separated Skills.sh path identifying a **Catalog Skill** (for example `vercel-labs/agent-skills/vercel-react-best-practices`).
_Avoid_: Slug, package name, remote key

**Skill Source**:
The upstream publisher/repository identifier reported by Skills.sh for a **Catalog Skill** (for example `vercel-labs/agent-skills`).
_Avoid_: Author, vendor, repo URL

**Snapshot**:
The complete bundle of skill files and its **Content Hash** returned by Skills.sh for a **Catalog Skill** at a point in time.
_Avoid_: Tarball, archive, release artifact

**Content Hash**:
The deterministic upstream hash of a **Snapshot**, used to compare an installed **Managed Skill** against the latest upstream **Snapshot**.
_Avoid_: Version number, commit SHA, etag

**Source Availability**:
Whether the upstream **Snapshot** for a **Managed Skill** or **Catalog Skill** can still be resolved from Skills.sh (`available`, `unavailable`, or `network-error`).
_Avoid_: Health, online status, liveness

### Local DSH management

**Skill Directory**:
The DSH-monitored directory (`$DSH_HOME/skills`) where every skill folder is discovered by DSH and inside which all plugin file mutations are confined.
_Avoid_: Skills root, install dir, plugin folder

**Managed Skill**:
A skill installed into the **Skill Directory** by this plugin and tracked in the **State Manifest**, retaining its **Catalog ID**, **Local Skill Name**, **Content Hash**, and install/update timestamps.
_Avoid_: Local skill, installed package, entry

**Local Skill Name**:
The kebab-case identifier (`^[a-z0-9]+(?:-[a-z0-9]+)*$`) used both as the folder name inside the **Skill Directory** and as the `name` field in `SKILL.md` so DSH discovers it.
_Avoid_: Folder key, skill slug, handle

**State Directory**:
The hidden plugin-owned directory (`.skills-manager`) inside the **Skill Directory** holding the **State Manifest**, atomic staging folders, and rollback backups.
_Avoid_: Cache dir, metadata folder, temp dir

**State Manifest**:
The JSON ledger inside the **State Directory** that records all **Managed Skills** and serves as the plugin's single source of truth for managed ownership and update comparison.
_Avoid_: Lockfile, registry, database

**Update Status**:
The result of checking a **Managed Skill** against Skills.sh: `up-to-date`, `update-available`, `source-unavailable`, or `check-failed`.
_Avoid_: Diff state, outdated flag
