# Windows lifecycle and release operations

## Choose the least costly sufficient path

- Keep local builds and manual upload as defaults. Use the lockfile, pinned tools, a clean approved snapshot and isolated outputs. Run source checks before native packaging. Do not copy secrets into build environments.
- In existing CI, keep inexpensive checks on ordinary changes and run the required Windows matrix on release demand. Do not drop release checks just because the CI quota has run out. A clean Windows host can run the same documented steps. Record the exact source, OS, architecture, Node/Electron versions, commands and differences.
- If authorized, preflight a private staging destination with a random small object. Prove conditional creation, duplicate rejection, readback and deletion of **only** the object successfully created. Verify absence. Distinguish permission failures from missing objects. A small probe does not establish large-file support. Track storage, requests, runner time and retained artifacts separately. Never assume a free allowance or change billing.
- Describe actual user-visible changes in release notes. Include migrations, interruptions and known limitations. Distinguish what is on main from what customers have installed. For infrastructure-only changes say the client bytes are unchanged and verify them.

## Temporary browser invitations

Keep invitation signing in a trusted operator service or OS credential store outside the distributed app. Use the project's maintained signed URL mechanism. Bind a short validity window, intended route, audience and random ID. Validate expiration, signature and canonical request at the origin. Avoid query strings in analytics, logs, errors, screenshots, shell history and evidence. Set private no-store responses and a no-referrer policy. Show expiry with timezone. Put a link on the clipboard only on explicit action.

Test valid, missing, malformed, expired, altered and forwarded requests, both HEAD and GET including Range. A reusable link is a bearer capability until expiration. Single-use redemption needs atomic server state and a separate download session for retries and ranges. Verify the updater policy separately. A public update URL for the same binary lets anyone retrieve it and is incompatible with restricted binary access. Link expiry never enforces an installed license.

## Windows acceptance matrix

Use disposable Windows accounts or VMs, each with isolated identity and test data. Do not overwrite an operator's installed app. Capture the following per edition and channel.

| Step | Evidence |
| --- | --- |
| Install A | Real NSIS wizard or one-click path, scope, shortcuts, elevation, cancel and retry. For assisted install test default and custom paths with spaces and Unicode. Keep the install directory separate from business data. |
| Launch | Resolve shortcut targets with a Unicode-aware shell API. Record PID, executable, version, data location and a deterministic sample record plus attachment hashes. |
| Discover | Verify a hidden candidate stays hidden. Observe scheduled and manual checks separately. Exercise offline, interrupted transfer, cancellation and retry. |
| Upgrade | Test progress, Later, explicit consent and busy work. Wait for the actual process to exit by handle. Verify installer exit and new process path, version, channel and original data. |
| Reinstall | Uninstall A or B without deleting user data. Reinstall B, including a different install directory. Confirm the same records reopen. Check the other installed edition remains intact. |
| Repeat | If B changes updater behavior, test B → C separately. A → B exercises A's outgoing logic. |

For an assisted wizard consider a step indicator, destination and shortcut options, review, progress and finish. Test keyboard, DPI, translated strings and silent updater handoff. Never silently change the existing install scope. Report automated native dialogs, simulated dialogs, loopback HTTP, real provider and installed-client checks separately.

## Close the run

Record baseline resources, run ID and cleanup owner before starting. Close temporary access first. Reconcile exact staging keys, trial Workers, buckets, secrets, permissions, artifacts, test profiles, processes, checkouts and branches against that baseline. Verify ownership and deletion authority. Exclude unrelated, unmerged or changed work. Retain approved evidence, source, user data, live assets, old links and recovery material. Verify absence after deletion. Report any leftovers, expiry and owner.
