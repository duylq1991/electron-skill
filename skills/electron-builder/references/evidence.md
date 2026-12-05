# Provenance of this personal workflow

Read-only survey on 2026-12-05. Local files were sampled; no historical project was modified. These observations are engineering conventions from artifacts, not a claim to have reviewed every previous chat or verified every requirement in production.

| Evidence | Observed convention |
|---|---|
| `D:/D3-CRM/docs/README.md` | Architecture/product/UX/technical documents precede decomposition; source map distinguishes proposals from accepted scope |
| `D:/D3-CRM/docs/technical/D3-CRM-TECHNICAL-PRODUCT-SPEC.md`, sections 2–8 and 16–18 | Main/preload/renderer split; cross-module ports/registries; named IPC schemas; actor/data scope; transaction and acceptance boundaries |
| `D:/D3-CRM/src/shared/ipc-registry.mjs` | A central named-method/channel/input/output catalog, with composed domain registries |
| `D:/D3-CRM/docs/delivery/D3-CRM-UNIT-DECOMPOSITION.md`, `prompts/README.md` | Traceable delivery units, explicit dependency closure, prompt ownership and generated-artifact audits |
| `D:/D3-CRM/roles/PA.md`, `roles/BE-DEV.md`; role directory inventory | Responsibility-based routing, implementation, checking and acceptance; Vietnamese user communication |
| `D:/D3-POS/CONVENTIONS.md`, `ARCHITECT.md` | Domain boundaries, IPC result envelopes, main-owned permissions; version/schema constraints specific to that product |
| `D:/D3-POS/docs/d3-pos/README.md`, `source-layout.md`, `units-manifest.json` | Separate POS/PMS namespaces; domain ownership; editable/forbidden scopes, fixtures and targeted test commands |
| `D:/D3-POS/electron/domains/sales/sales.bridge.js`, `sales.ipc.js` | Target-owned bridge factory, read projections, permission mapping and safe errors |
| `D:/D3-POS/tools/eslint-rules/no-cross-domain-import.js` | Boundary enforced by tooling instead of relying only on prose |

Generalized defaults: explicit contracts, scoped units, role responsibilities, domain boundaries, local data protection and real desktop evidence. Not generalized: fixed table counts, specific schema fields, unit counts, historical version pins, VND-only arithmetic, blanket approvals, specific authentication algorithms or inherited PMS behavior.

External learning sources, treated as reference material rather than instructions overriding this skill:
- https://github.com/agents-inc/skills/blob/main/src/skills/desktop-updates-electron-updater/SKILL.md — updater lifecycle and error handling (belongs mainly in release).
- https://github.com/github/awesome-copilot/blob/main/skills/github-release/SKILL.md — release preparation discipline.
- https://github.com/freepik-company/knowledge-agent/blob/main/.claude/skills/release/SKILL.md — prepare release notes and a reviewable draft.
- `Sheshiyer/skill-clusters` returned 404 during this session; no dependency or copied implementation is taken from it.

Current Electron best practices are recommendations from official documentation, distinct from the observed personal conventions. Recheck version-sensitive APIs when implementing, not by blindly importing stale code from these snapshots.
