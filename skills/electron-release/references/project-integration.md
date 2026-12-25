# App integration layout and npm scripts

This skill source has only `skill:*` scripts. App commands below belong in the app's own package.json and must be adapted to its existing build, schema/preload and native-module workflow. Do not add `npm run dev` to a release-only skill source to imitate an app.

```text
app-source/                       # Git private
  package.json, package-lock.json
  electron-release.json          # no secrets
  electron-builder config        # appId/productName/feed/target
  electron/core/update/           # main updater, or existing equivalent
  electron/preload.*              # named capabilities
  src/.../update/                 # banner/progress/ready action
  scripts/package-windows.cjs     # optional adapted local build helper
  scripts/verify-release.cjs      # copied helper, project-owned after review
../phat-hanh/1.0.3/               # outside source
  Setup-1.0.3-x64.exe
  Setup-1.0.3-x64.exe.blockmap
  latest.yml
```

Example app scripts:

```json
{
  "scripts": {
    "dev": "<keep the app's existing dev command>",
    "check": "<keep the app's existing checks>",
    "test": "<keep the app's actual tests>",
    "build": "<keep renderer/preload/schema build>",
    "package": "npm run build && node scripts/package-windows.cjs",
    "release:verify": "node scripts/verify-release.cjs --project . --artifacts ../phat-hanh/1.0.3 --tag 1.0.3"
  }
}
```

The angle-bracket values are explanatory examples, never executable commands to copy verbatim. Resolve version/artifact paths through existing config for recurring releases instead of hardcoding 1.0.3. `release:verify` checks local integrity; it does not publish or install.

The optional [package helper](../assets/package-windows.cjs) runs electron-builder with `--publish never`, keeps intermediate files in a task-owned temp directory, stages the [selected NSIS assets](package.md), calls the reviewed verifier, then copies them to a new version folder. Copy it and [verify-release.cjs](../scripts/verify-release.cjs) into the app only within an integration task. The helper requires an existing compatible electron-builder configuration; it does not choose signing mode or infer architecture for all platforms.

Start from [release map example](../assets/electron-release.example.json) and [builder example](../assets/electron-builder.windows.example.json), replacing example ownership/identity before use. Never overwrite a working project config wholesale with examples. Do not run builder's default publishing simply because it sees GitHub environment variables.

Role routing: [Release Manager](../roles/RELEASE-MANAGER.md) owns scope/state, [Updater Engineer](../roles/UPDATER-ENGINEER.md) owns update behavior, [Local Packager](../roles/PACKAGER.md) owns assets/integrity, [Release QA](../roles/RELEASE-QA.md) owns observed acceptance. Product-specific FE/DB/AppSec reviewers are brought in when those boundaries actually change, using the project's existing roles.
