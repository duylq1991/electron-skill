# Unit acceptance

1. PA reads the unit, screen, domain, IPC, data, security and dependency contracts. Freeze IDs, observable outcomes, mandatory checks, critical mutations and independence requirements before coding. Use the project status vocabulary.
2. TESTER designs cases from the specification before reading implementation. Record expected results independently.
3. DB-DEV prepares migrated test databases and seed SQL. Record fixture and baseline identifiers.
4. DEV implements within scope and hands off a revision. Changes to criteria go back to PA and the governing specification.
5. TESTER executes [layered tests](testing.md), records actual vs expected per ID and sends failures to DEV.
6. APPSEC checks changed trust boundaries and production isolation. DESIGNER checks runtime interaction and screenshots. Record explicit N/A reasons for each irrelevant role or layer.
7. Pipeline builds, runs applicable regression, smoke, structure and [hardcode checks](no-hardcode.md), and preserves logs. Review every finding.
8. PA reviews evidence on the delivered revision, records a provisional verdict and runs the evidence audit before updating the authoritative status. A failed mandatory item means Cần sửa. Missing evidence stays unverified. After fixes rerun affected checks and regressions. Mark Đạt only when every required outcome passes.

Record SELF_REVIEW whenever the author verifies their own work, including role switching. Require INDEPENDENT_REVIEW for independent acceptance. If unavailable, report the gap and never waive an existing requirement. Preserve prior failures when updating the report. Build success, test counts and units:check alone cannot prove acceptance.

## Generated project audit

Run npm run audit:acceptance -- docs/acceptance.json test/evidence/report.json (paths default as shown). Maintain the plan from the authoritative unit, with a revision identifying the code under test. For example:

```json
{"unit":"U01","revision":"abc123","requirements":["R1"],"mutations":["M1"],"independent":true,"required":["fixtures","unit","integration","e2e","DESIGNER"]}
```

The report repeats unit and revision and includes authors (array of implementation identities), reviewer (identity), review (mode), and three maps:

- requirements keyed by every requirement ID, with rows like `{"status":"PASS","evidence":"R1.log"}`.
- mutations keyed by every critical mutation ID, with KILLED and evidence. Use an empty object when none apply.
- checks keyed by PA, BE-DEV, FE-DEV, DB-DEV, TESTER, APPSEC, DESIGNER, Pipeline, implementation, fixtures, unit, integration, e2e, mutation, hardcode and any additional required names. Use PASS with evidence for completed work or `{"status":"N/A","reason":"No UI change"}` for optional checks only. PA, TESTER, Pipeline, implementation, hardcode, planned requirements and named mandatory checks cannot be skipped. Critical mutations require the mutation layer.

Evidence files must be nonempty and inside the report directory. Include commands, environment, expected and actual results, seed and redacted logs. The audit checks consistency only. PA verifies scope coverage, provenance, independence and content against the actual revision. Do not fabricate a passing report for a fresh starter.
