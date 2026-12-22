# Units, roles and inheritance

## Source-of-truth order

Read the existing document map before adding files. A useful progression is business scope → workflows/screens → technical and data contracts → units/dependencies → implementation prompts → test evidence. A proposed research document is not permission to implement its candidate behavior. Current user instructions and explicit project approvals govern scope; do not create new approval rituals for reversible routine work.

For inherited projects, record what is reused, adapted or excluded. Keep product namespaces distinct. POS docs coexist with legacy PMS docs; CRM treats inherited platform capabilities separately from CRM business ownership. A new skill must not resurrect removed legacy domains or edit an older manifest because its name looks canonical.

## A delivery unit is an observable outcome

Use concrete IDs and dependency links, one primary owner and an acceptance result. An implementation unit normally specifies:

- Goal, requirement/screen links and explicit non-goals.
- Owning domain and entry/read/write flow; do not ship a write-only UI that cannot fetch/refetch its state.
- Inputs/outputs/error and permission/data-scope contracts; bridge calls and invariants.
- Data/schema and transaction impact; migration and compatibility obligations.
- Dependencies by unit ID, editable/forbidden files, fixtures, assertions and commands.
- Primary/reviewer responsibilities and evidence needed for completion.

Use the existing readiness states. For new plans a light progression is specified → refined → implementing → verifying → done, with blocked carrying the actual missing decision. A module name, empty folder, mock screen or unimplemented service is not a done delivery unit. A dependency can support a separate isolated mock spike only when explicitly labeled; do not claim integrated completion before prerequisites work.

Split by demonstrable workflow or change boundary, not arbitrary file counts. Small bug fixes need not create a manifest. For large work check unique IDs, no unknown/self dependencies, an acyclic graph, one owner per unit, consistent contract references, and coverage from requirements through acceptance. If prompts are generated, edit their source and regenerate rather than hand-editing the generated contract/hash.

`scripts/check-units.py` accepts either a list of unit objects or `{ "units": [...] }`. Aliases: ID=`unit_id`/`id`, dependencies=`dependsOn`/`dependencies`, allowed files=`filesEdit`/`filesAllowed`, prohibited files=`filesForbid`/`filesForbidden`. Optional `roles` are project-relative role-file paths. The helper rejects unsafe/absolute paths and explicit files covered by a forbidden path/glob. For every concrete allowed file it warns if the file is absent (new files may be intended); generated/dynamic scopes still need human review. It never changes the manifest or claims business acceptance.

## Roles are work perspectives

| Responsibility | Owns |
|---|---|
| BA | Requirements, business rules, scope proposals and acceptance examples |
| PA / Architect | Scope, boundaries, sequencing, trade-offs and acceptance against user intent |
| BE | Main process, services, IPC authorization, OS integration |
| FE | Feature UI, named gateways, screen states and usability |
| DB | Schema, migration, queries, transactions, backup/recovery |
| Designer | Task flows, visual language and interaction consistency |
| Tester | Reproducible positive/negative cases and observed evidence |
| AppSec | Threat-relevant checks for changed trust/permission boundaries |
| Pipeline | Reproducible build and release readiness; uses release workflow separately |

Reuse project role files instead of replacing them with generic job descriptions. Role names are not automatic subagents or fake sign-offs. One agent can perform several responsibilities, and independent review is reported only when genuinely performed. No mandatory multi-agent execution or automatic creation of new chats.

When a scoped unit lacks an essential field/permission/schema decision, document the smallest missing decision with evidence and continue independent authorized work. Do not bypass a real frozen contract. If current session authorization already includes the change, record that evidence instead of requesting the same approval again.

## Handoff

Return completed/remaining unit IDs, actual behavior, contract/data changes, checks and limitations. Distinguish generated, reviewed, tested and accepted states. For an inherited product explicitly state which legacy compatibility paths were exercised. Publishing is not implied by marking a development unit done.

## Decision rights

BA supplies rules and examples. PA freezes the testable scope and owns the final decision. BE-DEV, FE-DEV and DB-DEV deliver implementation and diagnostics. TESTER records a verdict per requirement. APPSEC owns the security assessment, DESIGNER the UI assessment and Pipeline build integrity. A developer cannot independently approve their own work or relax criteria after failure.

When authorized and available, separate implementation and verification agents, in waves if useful. Give TESTER the requirements first and the implementation revision after test design. A separate human reviewer can perform the independent check. Record actual identities and limits per [acceptance](acceptance.md).
