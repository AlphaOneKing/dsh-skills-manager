# Issue tracker: GitHub

Issues and specs for this repo (`AlphaOneKing/dsh-skills-manager`) live as GitHub issues. Use the `gh` CLI for all operations.

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `gh issue view <number> --json number,title,body,labels,comments`.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments`.
- **Sub-issues**: `gh issue create --parent <parent> ...` or `gh issue edit <parent> --add-sub-issue <child>` (and include `Part of #<parent>` at the top of the child body for readability).
- **Blocking**: Use GitHub native blocking dependencies (`gh issue edit <child> --add-blocked-by <blocker>` or API fallback) and state `Blocked by: #<n>` at the top of the child body. A ticket is unblocked when every blocker is closed.
- **PR linking**: Every feature lands via a dedicated branch and Pull Request that references its issue with `Closes #<n>` and includes test evidence, AI tools/model used, and key human engineering judgments.

## Pull requests as a triage surface

**PRs as a request surface: no.**

## When a skill says "publish to the issue tracker"

Create a GitHub issue in `AlphaOneKing/dsh-skills-manager`.

## When a skill says "fetch the relevant ticket"

Read it with `gh issue view <number> --json number,title,body,labels,comments`.
