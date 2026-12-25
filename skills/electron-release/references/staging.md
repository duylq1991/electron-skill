# Staging and rollback

Choose simple manifest-last delivery for independent releases. Choose staged delivery for coordinated editions or an explicit approval gate. A group of independent overwrites cannot guarantee an atomic switch. A private staging upload grants no publication authority.

## Local checks

Use a trusted checkout with installed YAML and semver dependencies and immutable snapshots of the build outputs. Copy [set.example.json](../assets/set.example.json) and [plan.example.json](../assets/plan.example.json) to an operator workspace. Resolve paths relative to their containing JSON file. Replace every example identifier. Use a trusted existing release map for expected destination, channel, membership and filenames. Use the actual full commit verified against approved source. Never derive the expected list from a directory scan.

```sh
node scripts/verify-release-set.cjs set.example.json
node scripts/verify-release-plan.cjs plan.example.json
node scripts/verify-release-plan.cjs plan.example.json REVIEWED_HASH
```

The optional set check is for one Windows x64 NSIS version and channel with explicit **edition** and **channel** fields in each manifest. Standard feeds without those fields can still use the single verifier. Do not edit generated metadata to pass this check. Adapt the set check to trusted packaged identity evidence instead. Confirm the embedded feed, target and actual publisher separately. The set check hashes exact assets including manifest bytes. Keep the returned receipt and receiptDigest outside the asset folders.

The plan checker supports stable versions. Supply receiptDigest from the independently verified staging receipt, current and expectedRevision from the live pointer, and previousDigest from recorded history (null at first release). Map the public destination label to a pinned account and bucket in the operator's tooling. For rollback, point set and sourceCommit at the **previous** archived build with its matching checkout. The previousDigest must equal that archived receipt digest.

Review action, destination, revision, current and proposed versions, release notes, source, members and hashes. Recheck with the reviewed confirm value immediately before activation. Neither helper contacts a provider, establishes provenance, authenticates the approver, checks the live revision or writes a release. A hash only detects changed inputs relative to a trusted record. Do not pipe the first result into an automatic approval.

## Provider procedure

1. Upload immutable objects to a private run prefix. Require create-only writes. Read every object back, compare bytes, size and SHA-512, then write the receipt last. Namespace by version, commit and unique run ID. Keep authorization and secrets outside the receipt.
2. Before activation recheck permission, source revision, deployment identity and current state. Download all referenced objects again and compare the receipt against the approved one. Revalidate the previous binaries for recovery. Stage each new binary under its final immutable name. On retry, reuse only byte-identical objects. If any member fails, leave discovery unchanged.
3. For a shared Worker feed, bootstrap a single private record from the **currently served** verified version. Store a unique revision and complete active and previous sets. Pin exact manifest bytes or their hashes and expected binary identities. Route both browser downloads and updater feeds through that record. Keep old URLs stable. A malformed state fails closed. Switch readers one at a time and verify both report the same revision before enabling promotion.
4. For a separately authorized promotion, replace the record once using a conditional write against the approved storage ETag. On R2 use If-None-Match * for creation and If-Match for replacement. Never blindly retry a conflict or ambiguous timeout. Re-read state. Confirm revision, each feed, browser access, HEAD, a real 206 body and a complete hash-checked GET. Requests spanning a switch may observe different revisions. Retain the previous binaries for in-flight clients.
5. For rollback, independently approve the recorded previous set. Verify it is still safe to serve and intact even if the active binary is damaged. Switch conditionally, withdraw broken routes and reject a second rollback into the withdrawn release. Recheck all endpoints. Do not force installed clients to downgrade. Prepare a higher corrective version for upgraded clients. Restore data only through a separately tested migration or recovery plan.

## Rehearsal

Use isolated names and credentials, no production bindings, time-limited access and an initial denial check. Exercise A → B → A, wrong digest, stale writer, partial transfer, mismatched member, denied requests, old downloads, withdrawal and interrupted recovery. Confirm closure, delete only owned test objects and compare resource inventories. Report storage API, HTTP and installed-client results separately. See [R2 conditional operations](https://developers.cloudflare.com/r2/api/s3/api/) when implementing the adapter.
