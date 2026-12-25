# Updater integration and troubleshooting

## Set up the actual project

Identify the packaging engine and target before choosing the updater. For Windows NSIS use `electron-updater`: use the configured GitHub release repo or the configured `generic` feed, following [cloudflare.md](cloudflare.md). Keep source private. Reuse/update actual installed versions; do not assume a latest major is drop-in compatible. Preserve `app-update.yml` generation through builder config instead of scattering hand-built feed URLs.

Separate main updater state, narrow preload commands/events, and renderer presentation. Reuse the app's IPC contracts/result envelope. A typical state machine is idle → checking → downloading → ready → installing, with current/error/dev branches. Block overlapping checks/downloads/install clicks, handle sync rejections and updater `error` events, allow retries and clear stale state appropriately. Startup state must be queryable if events fire before renderer subscriptions.

Keep the following defaults unless the project selects another policy. See [scheduling and safe handoff](update-scheduling.md) for persisted intervals, backoff, consent and withdrawal.
- Check when the packaged app starts and every 30 minutes while running, plus a manual button for immediate testing.
- Download in the background; show progress and a persistent, visible banner when ready.
- Optional OS notification when ready; handle unsupported/failed/suppressed notifications and keep an in-app fallback. Clicking a notification opens the app, never installs without intent. Check Windows app identity/shortcuts or macOS signing requirements against current official docs.
- Install only after the user's restart/update action. Do not accidentally install on ordinary quit if this is the selected policy.
- No network update checks in development unless a separate intentional local test harness is configured.

## Save and quit correctly

Before handing off to the installer, validate readiness, serialize and await durable writes, prevent duplicate install requests, and switch to a controlled quit path so ordinary close-to-save/close-to-tray behavior cannot cancel the update. Finish background resources and window/renderer lifecycle deliberately. Let the updater launch the verified installer and perform its intended app quit/relaunch; do not invent arbitrary child-process runners or kill all Electron processes.

Do not use a guessed sleep as proof of process exit or promise that a timing change fixes a Retry dialog. If a short grace interval is justified, keep it named/configurable and verify the real old→new path. If save fails, keep the app open and data available. If launch fails after windows close, provide an explicit recovery route and log; do not leave a headless main process holding files indefinitely. Guard second-instance handlers against destroyed windows.

Use lifecycle logs to distinguish request, write completion, window closure, installer launch, before/will-quit and next startup version. Redact secrets/PII. For a Retry report, obtain exact message and inspect scoped app processes/logs, permissions, held files, native workers and close handlers. Do not claim root cause from the mere fact Retry worked; do not disable OS protections or force-close unrelated apps.

## Data and acceptance

Keep preferences/database/documents in the established userData/custom data root, never under the install directory. Test migrations and backup/recovery for data-changing versions. App rollback is not database rollback.

Acceptance includes:
1. A genuine installed old version with a recognizable persisted record.
2. Unpublished candidates not offered; GitHub stable Latest or the published Cloudflare root manifest discoverable through the intended client access path.
3. Automatic check observed without pressing Check (restart the old app after publishing or wait the configured interval).
4. For manual download, verify no binary request before permission. Visible progress/ready banner; OS notification where supported and permitted.
5. Explicit restart, installer completion without blocked quit, expected relaunch version and unchanged data.
6. Current-version/no-update, offline/retry and repeat-click behavior.

Updating A → B runs A's updater/shutdown code and B's installer. If B fixes the updater, B → C is needed to validate B's outgoing behavior. Do not keep bumping versions automatically to manufacture evidence; prepare the next test release only when authorized.
