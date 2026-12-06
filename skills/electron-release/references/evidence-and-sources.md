# Observed release baseline and sources

Personal baseline: Update Lab in this conversation, 2026-12-05. User explicitly chose two repositories, local builds and manual upload after rejecting cross-repo PAT/GitHub Actions publication.

- Private source and README-only public distribution repository were created and verified separately.
- Final files were staged under sibling `phat-hanh/<version>` directories outside source.
- Windows NSIS `.exe`, `.exe.blockmap`, `latest.yml` bundles were built locally; hashes matched.
- User screenshots confirmed installed versions 1.0.0 → 1.0.1 → 1.0.2 and preserved note content. This is evidence from screenshots/user reports, not an independent automated desktop acceptance run.
- A Retry/cannot-close dialog occurred in 1.0.0 → 1.0.1 and later succeeded. The precise cause was **not established**. 1.0.2 added deliberate window shutdown, a short renderer grace interval and lifecycle logs; it was not proven to fix outgoing update until a later upgrade from 1.0.2 is observed.
- Log from the 1.0.0 → 1.0.1 test showed differential download about 776 KB for a roughly 122 MB installer. This is one observation, not an expected saving guarantee.
- Initial generated-NSIS writes under Documents failed; staging in a task-owned OS temp path worked. Treat this as environment-specific recovery, not a mandatory global Windows configuration.
- Full installers use substantial Electron space; accumulated task-owned temporary builds caused ENOSPC and were explicitly cleaned after path verification. Never clean unrelated files or installed data.

Official references (check compatibility with actual installed versions):
- https://www.electron.build/docs/features/auto-update/
- https://www.electron.build/docs/publish/
- https://www.electronjs.org/docs/latest/api/notification
- https://www.electronjs.org/docs/latest/tutorial/security
- https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases
- https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository

Learning sources, not copied executable instructions:
- https://github.com/agents-inc/skills/blob/main/src/skills/desktop-updates-electron-updater/SKILL.md — lifecycle events, providers, retries and update testing.
- https://github.com/github/awesome-copilot/blob/main/skills/github-release/SKILL.md — version/changelog/release preparation.
- https://github.com/freepik-company/knowledge-agent/blob/main/.claude/skills/release/SKILL.md — prepare notes and draft-related actions before public promotion.

Differences from generic one-repo/CI workflows are intentional. Do not import their instructions to push tags to start CI, automatically publish, or impose signed-tag conventions onto this user's manual two-repo workflow. Their code-signing or channel claims must be checked against official docs rather than repeated uncritically.

Signing research (2026-12-06): see [signing.md](signing.md) for source comparison, version-specific configuration and separate signature acceptance. The three learning sources do not supply a complete Windows signing implementation. Microsoft guidance takes precedence over conflicting EV/SmartScreen claims in the Electron overview.
