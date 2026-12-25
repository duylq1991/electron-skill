# Editions, profile ownership and recovery

Apply only when the project has multiple products, profiles, selectable storage or recovery work. Keep existing stable identities and migration rules. Record decisions and evidence in the project's existing format. A [review worksheet](../assets/templates/data-lifecycle.md) is available for new projects.

## Resolve identity before opening data

Map each supported edition and channel to product name, install identity, executable, OS registration, userData, update cache, locator and feature policy. Preserve identity across upgrades. Exercise co-installation and removal in both orders. Enforce feature decisions at build, main service, IPC and renderer boundaries. Hiding a menu alone cannot authorize privileged operations.

| Location | Ownership and lifetime |
| --- | --- |
| Program directory | Replaceable application files, no mutable business records |
| Per-user state | Preferences, update timestamps and a validated locator for the data root |
| Business root | Profile database, managed attachments and required archives |
| Backups | Independent destination outside replaceable roots and source snapshots |
| Credentials | Platform credential service or established encrypted storage, excluded from transfer |

Before opening a database distinguish first launch from an unavailable existing root. Use canonical paths and stable ownership markers. Check permissions, aliases, symlinks, junctions, overlapping trees and root changes across dialogs. If an expected drive disappears, offer retry or locate and validate. Do not silently create an empty replacement. Persist a new locator only after verifying the destination. Reopen after moving the executable or reinstalling. Never place tests within a live root.

## Keep work bound to its owner

Resolve an authorized profile and operation ID in main before the first await. Capture the database handle or root generation and immutable scope for the operation. Validate it again before commit. Never pick up the currently visible profile midway through a task. If access changes, stop safely. Either complete under the original authorized owner or cancel explicitly. Route progress, cancellation and results by operation ID and owner. Discard stale UI updates. Do not let a delayed close or cancel affect a newer operation.

Test with two disjoint fixtures. Start an import under A, pause after validation, switch to B, then resume. Compare both databases and attachments. Repeat during restore, export and backup, including cancellation and a delayed response. A global locator replacement may require an exclusive lease and a blocked switch instead. Verify that competing writes and late callbacks cannot reattach the wrong root.

## Copy between editions

1. Define an explicit directional compatibility table by source, destination, backup format, schema and supported features. Reject unsupported reverse transfers, newer schemas and missing prerequisites. Keep ordinary same-edition restore rules intact.
2. Quiesce writes or take a consistent database snapshot with the engine's supported backup operation. Include referenced attachments and archives from the same logical snapshot. Do not copy a live database file alone. Keep tokens, sessions, machine keys, update consent and transient caches out.
3. Validate ownership, integrity, counts, size limits, free space, safe archive paths, duplicate names and attachment references before activation. Reject traversal and links. Show a redacted preview and require explicit confirmation. Cancellation leaves both sides unchanged.
4. For copy-only onboarding require an empty destination. Recheck under exclusive ownership immediately before activation. Do not merge, delete the source or overwrite an existing profile. Restore to a separate staging root, run migrations there, verify links and totals, then activate atomically where supported. For cross-volume transfer stage on the destination volume. Maintain a recoverable journal for non-atomic steps.
5. Simulate interruption before and after each durable boundary. Restart, recover or resume idempotently, reopen the destination, compare records and create an independent backup. Reauthenticate. Keep the verified source until a separately authorized retention decision.

## Evidence levels

Record each result separately. Claim only the highest consecutive level actually verified.

1. Backup produced from a consistent snapshot.
2. Manifest readable, supported and complete.
3. Every required member verified against recorded sizes and hashes.
4. Restore succeeded in an isolated root.
5. A fresh app process reopened the restored root.
6. Business invariants, relational links, attachments and historical access matched the baseline.
7. Original source remained unchanged after restore, cancellation and failure tests.

Use synthetic fixtures unless explicitly authorized otherwise. Include corrupt payloads, wrong password, missing volume, insufficient space and non-empty destination. A binary rollback does not reverse a database migration.
