# Local package and version control

## Plan the release

Read current package/lockfile version, Git status, latest published tags and applicable release notes. Preserve unrelated user changes. Do not require a clean tree for a package-only development test; for an official candidate record exactly which commit/changes produced the artifacts. Do not commit, push or publish unrelated changes to make the tree clean.

Take the user's explicit version/tag/title when supplied. Otherwise propose or choose a proportionate SemVer increment from the authorized task. Valid versions are not arbitrary labels: `1.0.3` in package.json, generated metadata and intended `1.0.3`/`v1.0.3` tag correspond. A display title such as `update 1.0.3` is independent. Use `npm version ... --no-git-tag-version` or the project's tool to keep lockfile package versions synchronized without creating/pushing surprise tags.

Tag convention lives in release configuration; never retag an already published asset just for cosmetics. Mixing v/no-v can affect old-blockmap URLs in some updater versions even when detection works; verify differential behavior and accept a full-download fallback rather than claiming all providers behave identically.

For signed releases, follow [signing.md](signing.md) before building and verify signatures before handoff. Record official-signed, explicitly requested unsigned-test or unresolved mode; do not silently treat missing credentials as permission for unsigned output.

## Build and stage outside source

Run the established build/preload/schema/native rebuild and relevant checks. Use the lockfile and compatible Node/Electron/native-module ABI; inspect `npm ci` lifecycle behavior when launchers download lazily. Do not automatically upgrade the stack or turn off signing to make packaging pass. Unsigned internal test builds are an explicit limited mode, not production signing guidance.

Build with publishing disabled (`--publish never` for electron-builder). Use existing commands when possible. Target a sibling directory such as `../phat-hanh/1.0.3`; generated/intermediate `dist` may remain ignored inside source but final binaries do not belong in the source Git tree. Package allowlists must exclude docs with private material, test profiles, secrets, scratch, historical source, databases and prior installers.

If a restricted Windows environment blocks generated tools from writing Documents, build in a task-owned OS temp directory, verify there, then copy finished assets to the final folder. Use a unique staging folder and do not mix partial output with a previous official bundle. Do not delete a different build or release silently. When cleaning owned temporary output, verify resolved absolute paths and containment first; never delete user data to fix build failures.

Preserve identity (`appId`, product/executable name), target arch/install mode and data-path behavior. Windows NSIS produces:

```text
phat-hanh/1.0.3/
  App-Setup-1.0.3-x64.exe
  App-Setup-1.0.3-x64.exe.blockmap
  latest.yml
```

The `.exe` is a full installer for first install and updates; `.blockmap` helps differential downloads; `latest.yml` points to the new artifact and its integrity information. These are not a separately authored patch program. Do not edit generated hashes/filenames by hand. Other platforms can require DMG/ZIP, AppImage and platform metadata; explicitly scope acceptance instead of claiming Windows tests cover them.

## Verify before handing off

Run the bundled verifier for the selected Windows strategy. Match manifest version, each referenced filename, actual SHA-512 and size, and, where required, readable blockmap. Reject missing/extra stale files in the release directory. Separately inspect packaged contents and signing when applicable. Verify the built feed points to the intended GitHub repo or Cloudflare Worker feed and contains no embedded infrastructure credential. Use Git tracked-file checks to establish installers are absent from private source history; do not claim `.gitignore` retroactively removes existing tracked files.

Run appropriate desktop smoke/upgrade tests on disposable profiles. Do not install an older candidate over the user's current app without an intentional test plan. A successful compiler/packager does not establish IPC/preload/native module or migration correctness.

Hand back exact absolute folder and file links, version/tag/title/notes, test outcomes, checksum results, source commit status, signing mode and remaining runtime acceptance. Keep one version folder per published candidate, with build provenance in project evidence rather than contaminating the three-file upload folder. Manual upload remains the next step unless explicitly delegated.

## Selecting a Windows strategy

Keep `differential` by default, including old projects with no strategy field. A missing blockmap fails verification. Never infer the strategy from leftover files. For explicit `full-installer`, verify that all supported installed clients fetch a complete installer without a blockmap, including clients that predate the new build. Test this through the actual feed. If the installed client still needs a blockmap, ship one for the transition.

For a compatible electron-updater client inspect its installed version and full-download setting (e.g. `disableDifferentialDownload`). Configure the packager to produce a matching manifest without differential metadata. A larger download can cost more bandwidth. Keep the original signed installer bytes. The package helper accepts `"updateStrategy": "full-installer"` with `"fullDownloadVerified": true` in the single-build map after verification. The flag records an operator decision, not runtime evidence.

```sh
node scripts/verify-release.cjs --project SOURCE_ROOT --artifacts VERSION_FOLDER --tag v1.0.3 --strategy full-installer
``

The two-file check requires exactly one local installer and latest.yml. Unknown strategies, extra files, blockMapSize, version mismatches and hash failures stop verification. Run the verifier only with trusted project dependencies. It performs no network or upload step.
