---
name: electron-release
description: "Prepare and distribute Electron updates using private source, local builds, GitHub Releases for free software or Cloudflare R2/Worker for paid software, and versioned artifact folders outside source. Use for updater integration, versioning, code signing, installer verification, manual upload guidance, or authorized draft/publish actions. Do not automatically introduce CI publishing or cross-repo tokens."
metadata:
  version: "3.3.0"
---

# Electron Release

Maintain this personal distribution model:

```text
Private source repo → build on local machine → sibling artifact folder/version
                                              ↓ human upload by default
Free software: public release repo → GitHub Releases → installed app auto-updater
Paid software: Cloudflare R2 → Worker update feed → installed app auto-updater
```

Source development belongs to `electron-builder`; that companion is not required to use this skill. This skill includes updater, package and publish procedures, not new business features.

## Discover and route

This is a portable Agent Skill for Codex, Antigravity and Claude Code. Use available local tools/connectors and authenticated GitHub CLI as appropriate; do not assume Codex-only tool names or another host's approval mechanism. Resolve scripts/references from this skill's location. Read [compatibility.md](references/compatibility.md) for host setup and [maintenance.md](references/maintenance.md) to update the skill itself. `metadata.version` versions this skill, not the Electron app or GitHub tag.

Read project instructions, Git/remotes, package.json and lockfile, builder configuration, updater implementation, identity/data paths and any `electron-release.json` before changing anything. Reuse existing configuration; never hardcode the Update Lab account, product name or machine paths into a new app.

Resolve product distribution from project/user context first: free software uses GitHub Releases; paid software uses Cloudflare R2 with a Worker feed. If unknown, ask before configuring a destination while continuing independent local preparation. Do not infer free software from source visibility, create a public release repo for a paid app, or silently migrate an existing feed. Read [cloudflare.md](references/cloudflare.md) for the paid route and migration acceptance.

If the project lacks a persisted release map, record the resolved fields in an appropriate existing config or a small `electron-release.json`: `sourceRepo`, `distribution` (`free` or `paid`), `provider` (`github` or `cloudflare`), `releaseRepo` (GitHub only), `feedUrl` and `bucket` (Cloudflare only), `artifactsRoot`, `targets`, `tagPrefix`, `publishMode`, `buildCommand`, `checkCommands`, `appId`, `productName`. An example: `sourceRepo=owner/app`, `releaseRepo=owner/app-releases`, `artifactsRoot=../phat-hanh`, `targets=[win-x64-nsis]`, `tagPrefix=v`, `publishMode=manual`. These are configuration fields, not an invitation to overwrite existing project layout. Do not put credentials there. Builder/feed settings remain authoritative for runtime; avoid duplicating configurable values without checking consistency.

Select only the requested procedure:
- New destination: [publish.md](references/publish.md), destination routing and public repository setup for free software.
- Auto-update behavior or install/retry issues: [updater.md](references/updater.md).
- Code signing, publisher identity or signature failures: [signing.md](references/signing.md).
- New version or installer: [package.md](references/package.md).
- Upload/draft/publish or release history: [publish.md](references/publish.md).

For app folder layout and concrete app npm scripts, read [project-integration.md](references/project-integration.md). This independent skill source uses `skill:*` maintenance scripts; `dev`/`build`/`package` belong to the app being released. Optional config/build examples under assets are adapted to the project, not copied over working configuration blindly.

Read the role relevant to the task: [Release Manager](roles/RELEASE-MANAGER.md), [Updater Engineer](roles/UPDATER-ENGINEER.md), [Local Packager](roles/PACKAGER.md), [Release QA](roles/RELEASE-QA.md). Each has concrete inputs, responsibilities, checks and limits. Use existing product FE/DB/AppSec roles when changed boundaries require them. Roles do not imply automatic subagents or fabricated reviews.

An end-to-end request may span the procedures. A package-only request ends with verified local files; a development change does not imply permission to publish. A request for a proposal ends with a proposal, not file edits.

## Invariants

1. Keep source private in this distribution model. For free software, the GitHub release repo is public; paid software uses Cloudflare R2/Worker instead of a public release repo. A single GitHub repo cannot provide private source with public Releases. Verify existing visibility; do not silently change it.
2. Build locally. Store complete release assets outside the source repository under a version folder. Exclude build output from Git and packaged app contents. Public repo main may contain README/license; installers belong in Releases assets, not Git history.
3. Default release operation is manual browser upload by the user. Do not add GitHub Actions, automatic cross-repo copying, or require a PAT/Actions Secret. Local authenticated tooling for the selected provider may be used when upload/publish is explicitly requested; keep credentials out of app/source/config/output.
4. For the Windows NSIS path, prepare the matching installer `.exe`, `.exe.blockmap` and generated `latest.yml`. GitHub attaches these to one release; Cloudflare uploads versioned binaries first and replaces the root manifest last, as the publication step. Other OS/arch targets need their own metadata/assets; do not assume three files cover all platforms.
5. Package version, generated metadata version, file hashes and intended tag must agree. `v1.0.3` and `1.0.3` are supported by the demonstrated updater; keep the chosen convention consistent and verify the provider in use. Title is display text, independent of updater version.
6. Keep stable appId, product/executable naming, install mode and data location across upgrades unless a deliberate migration covers the change. Data stays outside install/output directories.
7. Do not overwrite released binaries, retag versions, delete old releases or move Latest as incidental cleanup. For a code fix use a higher version. Explain any separately requested history/visibility change and its impact before acting.

For Windows packaging, prefer the existing official signing identity; if none is available, create or reuse a project-specific self-signed identity following [signing.md](references/signing.md). Label self-signed output and its trust limitations explicitly. Do not silently fall back to unsigned or install certificate trust automatically.

## Verify and report

Use existing project checks and inspect generated manifests. The read-only helper supports Windows NSIS:

```text
node scripts/verify-release.cjs --project SOURCE_ROOT --artifacts VERSION_FOLDER --tag v1.0.3
```

It resolves `yaml` or `js-yaml` and `semver` from the project's installed dependencies (normally supplied by its builder stack). If unavailable, report the dependency clearly; do not secretly install packages. It verifies metadata/version, installer checksum/size, local relative filenames, a readable blockmap and no unexpected files in that folder. It does not prove signing, installer safety, native-module/runtime compatibility, successful publishing or real auto-update behavior.

Report version, tag, title, source commit/repo, absolute artifact path, exact files, checks, publication state and next user action. Separate `built`, `verified`, `uploaded`, `published`, and `update tested`; do not infer one from another. After release, real acceptance is old installed app → detects/downloads → user chooses restart → new version opens → data survives. Notify the user of unresolved real-world issues rather than claiming a fix based only on tests.

Read [evidence-and-sources.md](references/evidence-and-sources.md) for observed Update Lab behavior and upstream references. Verify version-sensitive upstream guidance when implementing; do not copy third-party skill instructions as authority over the user's workflow.
