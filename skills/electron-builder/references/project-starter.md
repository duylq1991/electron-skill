# Starter app and daily development

Use the starter only for a new project when its simple JS/React stack fits. Existing apps keep their layout, toolchain, contracts and scripts; do not replace them with this example.

## Create

Run the absolute path of this skill's `scripts/create-project.cjs` with `--destination`, `--name`, `--product`. The destination must not exist; no dependency install, remote repository creation or publish is automatic. Nine role files are copied from this skill into the new app, together with a scoped unit template.

```text
my-app/
├─ package.json, vite.config.mjs
├─ electron/
│  ├─ main.cjs, preload.cjs
│  ├─ core/data-path.cjs
│  └─ domains/notes/              # service and owned repository
├─ shared/ipc-contracts.cjs       # named channels and payload validation
├─ src/renderer/
│  ├─ index.html, main.jsx, style.css
│  └─ features/notes/             # UI and named gateway
├─ scripts/dev.cjs, check.cjs, run-electron.cjs
├─ test/notes.test.cjs
├─ roles/                        # PA, BE, FE, DB, Designer, Tester, AppSec, Pipeline
└─ docs/unit-template.md
```

The preload is the process capability bridge. Notes service/repository belong to one domain; do not invent a cross-domain bridge file with no consumer. Add a target-owned bridge/port when a second domain actually needs it. The demo is a real single-user local notes flow, not an auth/RBAC framework.

## Commands (run in the app, not the skill source)

| Command | Behavior | Expected evidence |
|---|---|---|
| `npm install` | First dependency install; commits package-lock after inspection | Dependency installation result |
| `npm ci` | Repeat install from lockfile | Reproducible dependency resolution |
| `npm run dev` | Starts Vite on loopback then Electron; closes server when app exits | Actual desktop window, preload and IPC flow |
| `npm run check` | Syntax/entrypoint/contract checks | Command outcome; not runtime proof |
| `npm test` | Real notes persistence and invalid-payload tests using temp data | Test pass/fail |
| `npm run build` | Vite renderer production build | `dist/renderer` assets |
| `npm run preview` | Opens Electron using built renderer, no dev server | Production renderer asset resolution |

Node 22.12+ is the starter baseline; package engines/actual dependencies govern compatibility. Do not copy installed-user data into the dev profile. The data resolver uses an app dev directory in dev and the established userData location for packaged apps.

The starter intentionally does not include update/package/publish scripts or a remote repo. When development is accepted, `electron-release` can integrate those into the app through a separately scoped task. Its absence must not block development.

## Manual desktop check

Start dev → write a note → wait for saved status → close/reopen → confirm note. Build and preview → repeat using the same explicit dev profile. Try an invalid request in contract tests, not by granting arbitrary renderer capabilities. Record actual Electron version, commands, observed behavior and missing checks; a successful Vite build or endpoint response alone does not prove the window was usable.

## Verification

Generated projects include the [acceptance plan format](acceptance.md), test-only SQLite fixtures, Notes integration, mutation and Electron E2E scripts and two audits. See the [starter commands](../assets/project/README.md). Run audits in the generated app. Extend cases and mandatory checks for the real product.
