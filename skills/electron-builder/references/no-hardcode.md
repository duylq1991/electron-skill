# Business samples and false positives

Seed all sample business records, permissions, pages and API responses into isolated SQLite via SQL before use, including generated cases. Query stored rows. Never return JS arrays, parsed seed files, JSON or mock repository results in place of real behavior. No positional permissions, fixed success, demo fallback on empty/error, test-ID branches or provider switching based on development mode. Empty stays empty and errors stay visible.

Enums, IPC names, specified rules, validation, SQL, UI labels, error codes and independent expected values are legitimate. Never derive the oracle from the method under test or assert a constant against itself.

Run npm run audit:hardcode in generated projects. Inspect reported locations and record dispositions. The scanner is heuristic. Review skipped/focused tests, missing or circular assertions and provider wiring manually too. Vary actual database contents per [testing](testing.md). APPSEC inspects the final archive and unpacked resources for fixtures, seeds, test adapters and debug switches, and verifies production cannot enable them. Unresolved findings block acceptance.
