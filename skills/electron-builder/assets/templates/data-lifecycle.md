# Storage review

- Source and destination editions, channels, identities and supported direction
- Locator ownership and behavior when a drive is unavailable
- Allowed schema range, migration order and supported backup format
- In-flight operation owner, scope checks, cancellation and restart policy
- Quiescence, snapshot, staged activation and recovery boundaries
- Credential exclusions and reauthentication

| Scenario | Fixture and baseline | Expected | Observed | Evidence | Remaining risk |
| --- | --- | --- | --- | --- | --- |
| A starts, B active at completion | | | | | |
| Cancel or interrupt before activation | | | | | |
| Wrong edition, corrupt or incomplete backup | | | | | |
| Non-empty destination or missing drive | | | | | |
| Restore, reopen, compare source and destination | | | | | |

Highest verified recovery level and missing checks from [data lifecycle](../../references/data-lifecycle.md)
