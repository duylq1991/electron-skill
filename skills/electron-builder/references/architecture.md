# Architecture and implementation decisions

## Follow existing ownership

Two layouts were observed locally. D3-POS uses `electron/domains/<domain>` for backend domain code and `src/features/<domain>` for UI. D3-CRM uses `src/main`, `src/preload`, `src/shared`, `src/renderer/features`, and a separate platform layer. Preserve either working layout; directory renaming is not a prerequisite for good boundaries.

For a new medium-sized app, a useful default is:

```text
electron/
  main.*                 # composition and application lifecycle
  preload.*              # narrow renderer capabilities
  core/                  # sessions, configuration, backup, OS services
  database/              # migrations, connection and data-path resolver
  domains/<domain>/      # IPC, services, owned repositories, bridge/port
  shared/                # channel/schema/error catalogs, auth helpers
src/
  features/<domain>/     # UI, hooks and named gateway
  windows/               # window/screen orchestration
  shared/                # actual shared components and tokens
  routes/                # navigation and route protection
docs/                    # scope, contracts, units, evidence as needed
```

Small apps may keep fewer files. Do not create domains with no real ownership, empty enterprise layers, or a new backend service for each screen. Keep platform mechanisms separate from business domains. Select ESM/CJS/TypeScript to match the project; all are permitted.

## Main, preload, IPC, renderer

- Main owns app lifecycle, privileged operations, authorization and persistent data access. Keep business logic out of bootstrap and IPC routing.
- Preload exposes named methods through `contextBridge`; never expose raw `ipcRenderer`, arbitrary channels, filesystem, SQL, or unrestricted shell execution.
- Use `contextIsolation: true`, `nodeIntegration: false`, restrictive CSP, and appropriate sandboxing. If a dependency conflicts, investigate rather than disabling protections as a shortcut.
- Verify IPC sender and frame against the app's trusted windows/origin. Validate inputs on the main side and validate/serialize outputs. Derive actor identity from the main-owned session, not renderer-provided `userId`.
- Maintain one authoritative channel/schema/error/permission catalog, with domain catalogs composed when needed. Avoid repeated strings in UI. Preserve the project's result envelope; for new apps `{ok:true,data}` / `{ok:false,code,message}` is a useful default. Return safe Vietnamese messages, not stack traces, SQL, tokens or private paths.
- Unsubscribe renderer listeners on cleanup; avoid duplicate handler registration and event leaks across window reloads. Contract changes include preload wiring and real consumers, not just a new handler.
- Renderer may hide unavailable actions for usability, but main/service enforce RBAC and row scope. Test denial as well as success. Keep loading, empty, error, forbidden, stale and unsaved states coherent.

## Two kinds of bridge

1. **Preload/context bridge:** crosses process and capability boundaries; maps named renderer APIs to allowed IPC.
2. **Domain bridge/port:** an application API owned by a target domain; defines data, invariants, auth/data scope, and side-effect expectations for cross-domain callers.

Do not confuse the two because a project uses `.bridge.js` for both. Document the role at its boundary. A read projection for reporting/reprint must not unexpectedly resume orders or mutate a sale. Domain callers cannot bypass validation or permissions just because they are in main.

Cross-domain flows can use injected ports/handler registries (CRM) or target-owned bridge factories (POS). Avoid cyclic imports and direct use of another domain's repositories/tables. A coordinator may own a transaction across domains with explicit participant contracts; do not assume nested database transactions provide distributed atomicity.

## Data and business correctness

See [storage and recovery](data-lifecycle.md) before changing profile ownership, data location or edition transfer.

Use one configured data-path resolver. Persist outside the install directory; separate dev/test/packaged profiles. Schema comes from migrations/schema sources, not from treating an arbitrary runtime database as design authority. Never inspect customer database contents for architecture research when code and docs suffice.

Choose one business owner per aggregate. Specify state transitions, permission/data scope, conflict behavior, idempotency where writes can be repeated, transaction boundaries and audit/redaction requirements. Use parameterized queries. Money needs an explicit currency and rounding policy; do not universally copy the POS whole-VND rule, UUIDs from CRM, or a fixed password work factor.

Migration work must account for installed-user data, upgrade order, backups and failure recovery. Reverting application binaries does not undo schema changes. Do not enable cloud connectivity or copy legacy schemas to a standalone app just because related D3 products have them.

## Verification proportionate to impact

Validate a real vertical flow. Test contract wiring, invalid requests and permission denials; meaningful service outcomes, rollback/idempotency and migration compatibility; UI interactions and error states; and Electron startup/preload/window/file behavior where affected. Use a temporary database or fixture profile, not live user data.

Check native-module ABI and build/preload asset resolution when dependencies or entrypoints change. A passing unit suite, static grep, browser-only smoke or role checklist cannot establish packaged desktop correctness. Preserve required project gates but avoid unnecessary full-suite reruns after unchanged results.

Official references (verify for the versions actually in use):
- https://www.electronjs.org/docs/latest/tutorial/process-model
- https://www.electronjs.org/docs/latest/tutorial/ipc
- https://www.electronjs.org/docs/latest/tutorial/security
- https://www.electronjs.org/docs/latest/tutorial/context-isolation

## SQLite fixture isolation

Resolve distinct production, development and per-case test directories before opening files. Reject missing test roots and overlap with installed or developer profiles. Seed development only explicitly. In a fresh test directory run the real migrations for SQLite apps, enable foreign keys, commit common and case SQL, check foreign_key_check and integrity_check, snapshot before and after, close connections and remove only owned temporary files. Preserve the real storage contract of non-SQLite apps. Their sample inputs still come from a separate seeded SQLite database.

Keep external simulations in test-only provider-fixture.sqlite with its own schema keyed by scenario and call order. Store accounts, external IDs as text, permissions, response pages, cursors, faults and redacted calls there. Inject a querying adapter only at the external provider interface from the test harness. Keep UI → gateway → preload → IPC → Main → services → repository real. Never add fixture tables to production migrations or persist transient sessions, selections or secrets just for tests.
