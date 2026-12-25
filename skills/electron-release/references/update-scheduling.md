# Scheduling and safe handoff

Keep an existing app's policy. Pick cadence and consent separately. The original startup + 30 minute example suits timely discovery. The [low-request example](../assets/update-policy.example.json) trades slower discovery for fewer checks. For 1,000 continuously running installations, 48 versus 2 scheduled checks per day means roughly 48,000 versus 2,000 checks. Measure actual HTTP requests separately, including redirects, retries, manual checks and downloads.

## Main process

1. Scope one scheduler to installation, OS user, edition, channel and target. Avoid duplicate timers on window reload or business profile switch. Disable network activity in development by default. Use a single in-flight check or download.
2. Store a small validated record outside business data and backups. Include last attempt, successive failures and an optional validated offer. Never persist credentials, a signed URL, consent or an installer path. Use a private temporary file and atomic replacement. Reject mismatched scope, invalid fields, oversized records and impossible dates. Clamp future attempt times after a clock change.
3. On launch, compute the remaining interval from the persisted attempt. Wait that duration plus random jitter (15 to under 75 seconds in this example). On resume, schedule at most one due attempt. Never replay missed intervals. Before network access persist the attempt so a crash consumes the slot. If persistence fails, suspend automatic checks and offer a manual diagnostic.
4. On success reset failures. After failure 1, 2, 3+ use 12, 24, 48 hours respectively in this policy, respecting longer server retry instructions. Manual checks obey main-process cooldown and in-flight limits, then reset the automatic deadline. A renderer supplies an action, never a feed URL. Show remaining wait without hammering IPC.
5. When redisplaying an offer, label its last check time. Revalidate before download. If withdrawn, stale or changed in version, filename, size or hash, discard the old authorization and prompt again. Present actual version-specific user changes and any migration constraints. Keep raw HTML out of UI.

## Download and exit

- Match the packaged provider and target. Validate manifest size, version, safe filename, edition, channel, architecture and schema compatibility using trusted project metadata. Reject a wrong target even with a valid checksum. When metadata lacks these fields, inspect the build identity, feed isolation and signed release evidence.
- Only use expected HTTPS routes and explicitly allowed provider redirects. Do not forward credentials across origins. Keep download, install and restart decisions separate. If consent is required, configure the updater to prevent accidental automatic installation on normal exit.
- Check size, SHA-512 and publisher policy after download and again at handoff. Never treat a hash from the same feed as publisher authentication. Reject changed files, unexpected paths, symlinks, downgrades and unintended prereleases. Revoke consent on Later or a changed offer. Defer while work or writes remain pending.
- Test with a controlled clock and a fake provider. Cover repeated launches, window reload, sleep, clock rollback, simultaneous requests, corrupt history, write failure, offline backoff, swapped payload, withdrawal, busy exit and repeated quit. Await the observable ready or error event with a test timeout. Repeat the real installed lifecycle separately.
