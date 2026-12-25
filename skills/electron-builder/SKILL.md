---
name: electron-builder
description: "Develop or extend Electron business apps using domain boundaries, explicit IPC and preload contracts, domain bridges, role-based delivery, and verifiable implementation units. Use for Electron product ideas, brief or full specs, UI prototypes, inherited apps, governed units, fixes, app setup, architecture, features, refactoring, and private source repository setup. For updater integration, packaging, or GitHub Releases, use electron-release. This skill is distinct from the electron-builder npm package."
metadata:
  version: "4.1.0"
---

# Electron Builder

Build working desktop software in Vietnamese collaboration, following the user's observed D3 development style without copying a specific product's business rules. This skill handles development; the companion `electron-release` handles distribution. Both can be used independently if only one is installed.

## Start from evidence

This is a portable Agent Skill for Codex, Antigravity and Claude Code. Use the current host's available file/search/shell/Git tools; no named MCP connector, agent orchestration API or editor is required. Resolve reference/script paths from this skill's folder, not the app's working directory. Read [compatibility.md](references/compatibility.md) for installation, invocation or host differences, and [maintenance.md](references/maintenance.md) when updating the skill itself. Its version is `metadata.version`, independent of the app version.

Read applicable project instructions, Git state/remotes, package scripts, architecture/product documents, role definitions, IPC/preload catalogs, schema migrations, and the active unit manifest. Inspect a representative end-to-end feature before proposing layout changes. Respect project-specific source-of-truth and generated-file rules.

Separate facts observed in code from proposed changes. Do not treat draft specifications as implemented behavior or old project constraints as universal rules. Resolve routine decisions autonomously within the authorized scope; seek a decision only when a material business rule, destructive operation, frozen contract, or explicit approval gate actually requires it.

For a new app, establish the business workflows, target OS, persistence/offline needs, and data/permission boundaries. Default to Windows-first/local-first when no contrary requirement exists; do not infer cloud sync, multi-tenancy, or other OS support. Reuse a compatible stack already selected in the project. Verify current official guidance before choosing new package versions; do not copy version pins from D3 snapshots.

If source hosting is requested, inspect whether the intended repository exists before creating it. Create a **private** source repository and verify visibility. Keep database files, credentials, dependency folders, generated installers and release output out of tracked source. New GitHub setup does not imply permission to publish binaries. Do not change an existing repo's visibility or remote to make it fit this workflow.

## Route the request before planning

For every product or app development task, follow [intake and routing](references/intake-and-routing.md). Infer evidence from the request and relevant artifacts yourself. Run Python 3.9+ [route.py](scripts/route.py) by absolute path with those flags. Never ask the user to select a route. Skip routing for skill maintenance, installation, standalone repository administration or release-only handoff.

Read the returned workflow, its selected branch and supplements only as applicable. Respect stop_after throughout. For analysis deliver findings or requested specs. For plan add sequencing and acceptance without implementation. For implementation continue through the common steps below, using the starter only when appropriate. For 01–06 use [PA](roles/PA.md), [architecture](references/architecture.md) and [unit guidance](references/units-and-roles.md) as needed. Reclassify if the evidence changes. No automatic approvals or mandatory documents.

## Choose the work size

For a new app, read [project-starter.md](references/project-starter.md). The optional starter in `assets/project` has real `dev`, `preload:build`, `check`, `test`, `build`, `preview` commands; use [create-project.cjs](scripts/create-project.cjs) only for an absent destination. It copies role files and a unit template, but does not install dependencies, create remotes or add release behavior. For an existing app preserve its actual commands/layout. The npm scripts in this skill's own package.json are `skill:*` maintenance commands, not app development commands.

- Small change: trace its affected flow, make the focused change, and run relevant checks. No compulsory full spec pack or role ceremony.
- New domain, major feature, or inherited product: map requirements and screens, define ownership/contracts, then decompose into implementable units.
- Existing governed unit: follow its current manifest, dependencies, file scope, and acceptance requirements. Do not invent missing approvals or silently expand a frozen contract.

Read [architecture.md](references/architecture.md) for domain layout, IPC, bridge, data, UI and runtime decisions. Read [units-and-roles.md](references/units-and-roles.md) when planning or executing units, role handoffs, or legacy inheritance. Read [evidence.md](references/evidence.md) when the user asks why these defaults were chosen or to compare them with D3 projects.

## Implement a complete flow

Trace UI → named preload method → registered IPC → main-side validation/authorization → application/domain service → owned repository → persistence. Cross-domain work uses an explicit target bridge/port or coordinator, not another domain's private model/SQL. Keep renderer logic separate from security authority.

For each changed contract, synchronize the registry, input/output schemas, main handler, preload API, renderer consumer and relevant contract tests. Avoid generic `invoke(channel, payload)` exposure. Distinguish the Electron `contextBridge` boundary from application-level domain bridges.

Treat delivery roles as responsibilities, not automatic agent spawning: BA, PA/Architect, BE, FE, DB, Designer, Tester, AppSec and Pipeline as needed. One agent may perform multiple roles. Follow current user/tool rules for delegation; never report an independent review that did not happen.

Read only the relevant detailed role before doing or handing off that work: [BA](roles/BA.md), [PA](roles/PA.md), [BE-DEV](roles/BE-DEV.md), [FE-DEV](roles/FE-DEV.md), [DB-DEV](roles/DB-DEV.md), [DESIGNER](roles/DESIGNER.md), [TESTER](roles/TESTER.md), [APPSEC](roles/APPSEC.md), [Pipeline](roles/Pipeline.md). Each defines inputs, ownership, outputs, checks and decision boundaries. For new unit assignments use [unit-template.md](assets/unit-template.md); do not replace existing role/manifest governance merely to match these examples.

Test meaningful behavior: authorization denials, invalid inputs, business invariants, persistence/transactions, migration upgrade paths, cross-domain integration, UI states and actual desktop interactions affected by the change. Use existing commands and relevant fixtures. A browser preview alone is not Electron runtime evidence. Keep dev profiles/test databases separate from installed-user data.

For a unit manifest, `python scripts/check-units.py MANIFEST.json` checks IDs, dependency cycles and role/file references when provided. It is a structural audit, not business acceptance. See the reference for supported field aliases; do not replace a project's authoritative schema just to use this helper.

For edition isolation, data paths, profile switches, backup or restore, follow [data lifecycle](references/data-lifecycle.md). Include the identity matrix, supported transfers and observed recovery level in the handoff when relevant.

## Finish and hand off

Report the implemented behavior, affected units/contracts/migrations, checks with actual outcomes, and material limitations. Keep unverified desktop/UAT cases explicit. For multi-unit work update the existing manifest/evidence source; generated prompts are regenerated through their owner tooling.

When development is ready for distribution, hand off the source root/repo, package version and scripts, stable appId/product identity, platform targets, migration/data paths, test results and unresolved release risks to `electron-release`. Do not run packaging or publish merely because development finished.

## Unit verification and acceptance

For implementation units follow [acceptance](references/acceptance.md) before coding and before closing. PA maps requirements, TESTER defines independent expectations first, DB-DEV seeds isolated SQLite, then DEV implements. TESTER verifies the handed-off revision using [layered tests](references/testing.md). APPSEC and DESIGNER inspect affected boundaries and runtime UI. Pipeline runs regression and [hardcode checks](references/no-hardcode.md). PA decides against evidence per requirement. Never count SELF_REVIEW as INDEPENDENT_REVIEW or close with a missing mandatory check. Apply relevant checks to fixes without requiring a new manifest.
