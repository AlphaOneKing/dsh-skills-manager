# Commit prebuilt host and client bundles for zero-config dsh plugin install

We commit compiled host (`lib/`) and browser (`client/client.js`) artifacts directly in Git without a `prepare` lifecycle script in `package.json`, while enforcing source-to-artifact parity in CI and local checks (`npm run build`). We also avoid narrow DSH peer-dependency ranges and use runtime slot feature detection (`settings.section`, optional `settings.section.icon`) so the plugin installs and renders smoothly across DSH `0.2.0` through `0.2.2+`.

## Considered Options

- **Build on install via `prepare` script**: Rejected because `dsh plugin add github:<owner>/<repo>` delegates to pnpm, which blocks git-dependency build scripts by default until users manually edit `pnpm-workspace.yaml` `allowBuilds`. That would break the single copy-paste install command required by users.

## Consequences

- `dsh plugin --profile web add github:AlphaOneKing/dsh-skills-manager` succeeds in one step on fresh DSH installations.
- Every PR that modifies `src/` must rebuild and commit updated `lib/` and `client/client.js` artifacts; CI verifies there is no build drift.
