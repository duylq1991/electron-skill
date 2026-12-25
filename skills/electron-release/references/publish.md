# Release destination and publication

Resolve the [distribution matrix](distribution.md) first. Use this procedure for GitHub and [cloudflare.md](cloudflare.md) for Cloudflare. For an existing custom host use its verified upload, activation and recovery procedures.

For coordinated releases or a private candidate see [staging](staging.md).

## GitHub destination setup

Discover owner and repo names from project config/remotes/user context. If source is private and no release destination exists, create a separate **public** repo only within the requested setup scope. Check name collisions first, preserve existing projects, and verify visibility afterward. A README-only public repo is sufficient; no source-copying workflow is needed. Source repo setup normally belongs to `electron-builder`, but verify its privacy before release.

Never switch the source repo to public or give the app a private-repo token to avoid using two repos. A private GitHub repo's Releases are private too. Visibility cannot be split by folder/branch. A normal `git push` of source is not publishing a binary release.

## Default: the user uploads manually

Prepare and verify local assets before instructing the user:
1. Open the **public destination** → Releases → Draft a new release.
2. Choose/create the agreed tag (`v1.0.3` or `1.0.3`) on its README branch. This tag refers to public repo content, not the source commit. Record source provenance separately.
3. Enter the chosen title and accurate release notes.
4. Attach the complete verified Windows set for the chosen strategy in **Attach binaries**, not the release-notes editor. The installer may be rejected as an inline text attachment even though it is valid as a release asset.
5. Wait for all uploads, verify filenames, mark the intended stable release Latest, do not mark it prerelease, then Publish.

There are no subfolders within Releases assets. Do not upload only a ZIP of the bundle, or commit `.exe`/metadata to the public repo's Code tab instead. Keep the workflow's user-facing instructions short and sequential for learning.

If the user asks why extra Source code ZIP/TAR.GZ entries appear, explain that GitHub generates links to the **public repo's tagged contents**. In a README-only repo they contain that README, not private source. Check actual tagged contents before claiming what is inside.

## When upload or publish is delegated

Use an available GitHub connector/CLI with the user's authenticated account and correct destination. Do not ask for or reveal tokens in chat. No cross-repo automation token is necessary for authorized local CLI actions. Prefer a reviewable draft if requested. A request to prepare files alone is not upload authorization; a request to upload draft is not permission to publish/move Latest. Honor explicit publish authorization without inventing another approval step.

Differential example (omit BLOCKMAP for verified full-installer releases), adapted to actual paths/tag/title:

```text
gh release create TAG EXE BLOCKMAP LATEST_YML --repo OWNER/PUBLIC_REPO --draft --title TITLE --notes-file NOTES_FILE
```

A draft may create a tag depending on GitHub behavior; inspect actual remote state rather than assuming local tags mirror remote tags. Do not tag/push the private source branch as a prerequisite for the public README tag. Check whether the release already exists. If an operation fails or its outcome is unknown, read state before retrying; do not use clobber/force to overwrite published assets. Re-upload only missing draft assets after checking integrity. Stop and report permission/billing/auth/immutable-release blockers rather than looping.

Before promotion verify remote assets and metadata (download into a task-owned scratch directory if needed), target repo, tag, version and intended Latest/prerelease state. Changing Latest changes what installed clients can be offered. Confirm the user-authorized promotion scope; do not promote patches on an older version line by accident.

## After publication and history

Read remote release state, asset names, sizes and public download access; compare the deployed manifest and installer hash when practical. Report the release link and installation link. Installed apps should not need GitHub authentication.

Old releases do not disappear when a client updates. Retain them by default: support history, old links and potentially differential downloads. Cleanup is a separate explicit task with a retention policy and recovery considerations. Do not promise an old asset is always required or that deleting it prevents full updates: verify the updater's fallback. Renaming a release title is cosmetic; changing/removing tags/assets affects download URLs and may be disallowed for immutable releases. For broken code ship a higher hotfix; do not silently replace a published installer or claim binary rollback safely reverts database migrations.
