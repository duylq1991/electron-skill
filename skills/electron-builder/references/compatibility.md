# Portable host behavior

The common contract is a skill directory containing `SKILL.md` with standard `name`, `description`, string-valued `metadata`, relative references and optional scripts. Instructions must not require a particular model, proprietary tool name, automatic delegation, slash-variable expansion, preauthorized shell commands, or a host-specific hook. Existing project instructions and the host's actual authorization rules still apply.

Use whatever file reading, search, patch, terminal, browser or connector tools the current host exposes. Prefer a sufficient GitHub connector or `git`/`gh` when available; if neither supports a required action, give a concrete manual handoff rather than claiming it happened. Roles are responsibilities, not an assumption about multi-agent APIs.

Resolve scripts from the loaded skill folder and pass project paths explicitly. `scripts/check-units.py` needs Python 3.9+ (or a compatible `python3`/`py -3` launcher); release verification requires Node and project build dependencies. Do not install packages or a runtime implicitly just to make a skill run. Paths containing spaces need the host shell's correct quoting. A missing helper runtime does not prevent reading and following the workflow manually, but do not mark automated checks as passed.

## Locations and invocation

Official documentation checked 2026-12-05; installed host versions can differ.

| Host | Personal/global skill root | Project skill root | Explicit invocation |
|---|---|---|---|
| Codex | Current docs: `~/.agents/skills`; this desktop installation already discovers `~/.codex/skills` | `.agents/skills` | `$electron-builder` / `$electron-release` where skill mentions are supported; otherwise name it in the request |
| Claude Code | `~/.claude/skills` | `.claude/skills` | `/electron-builder` / `/electron-release` |
| Antigravity App/CLI/IDE | `~/.gemini/config/skills` | `.agents/skills` | `/electron-builder` / `/electron-release` or a natural-language request |

Antigravity docs also describe legacy `~/.gemini/antigravity/skills` and `.agent/skills`. Inspect the actual installed host before choosing a legacy path; do not install duplicate same-name copies into all supported paths. Claude Code does not automatically share every Codex/Antigravity directory. A project-scoped skill may shadow or be shadowed by another scope; inspect the active copy/version before troubleshooting behavior.

`agents/openai.yaml` is optional Codex UI metadata, not a runtime requirement. The skill's essential instructions never live only in that file. Other hosts use the common `SKILL.md`; their version-specific handling of extra files/frontmatter must be verified if a loader rejects the folder.

The same instructions and helper code have been structurally validated and run locally; that is **not** evidence of native skill discovery, UI behavior, or model execution in all three products. To verify a host, confirm the active skill version, invoke a read-only planning task, check linked references/scripts resolve, and only then try a real scoped task. Record host-native tests as unverified until observed.

Sources:
- https://developers.openai.com/codex/skills
- https://code.claude.com/docs/en/skills
- https://antigravity.google/docs/skills
