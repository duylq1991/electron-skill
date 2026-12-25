# Paid default: Cloudflare R2 and Worker

Use this route when the project selects Cloudflare for any edition. This records the D3 PMS workflow discussed on 2026-12-06; discover each project's bucket, Worker URL and routing rather than copying that app's names. Keep source private, build locally with publishing disabled, and retain versioned artifacts outside source. Manual upload is the default; packaging alone does not authorize upload or publication.

## Destination and updater

Persist the actual distribution, `provider=cloudflare`, `feedUrl`, `bucket`, artifact root and target in the release map. No GitHub `releaseRepo` is required. Configure electron-builder's `generic` publish provider with the Worker feed URL so packaged `resources/app-update.yml` points there. Reuse the existing channel and publisher identity. The demonstrated Worker uses the latest channel and disables multipart range requests; verify the actual Worker and installed updater before adopting those settings.

For Windows NSIS, the demonstrated bucket layout is:

```text
<bucket>/
  latest.yml
  releases/
    1.2.2/
      App-Setup-1.2.2.exe
      App-Setup-1.2.2.exe.blockmap
```

The installed app reads `/latest.yml` through the Worker. In this layout the Worker resolves manifest-relative binary requests to `releases/<version>/`. Inspect that routing: storing files under version folders alone does not make updater URLs work. Verify both manifest `path` and `files[].url`, installer and blockmap requests, content length, hashes and range responses through the client-facing URL. Do not manually invent hashes or move the manifest into the version folder while clients read the root feed.

Keep R2/Cloudflare administrative credentials out of the app, config, release bundle and logs. A Worker URL alone is not license enforcement. Preserve any existing license/authentication contract; if protected downloads are required, verify manifest, binary and range requests all support it without embedding infrastructure secrets.

## Simple release

For grouped releases follow [staging and rollback](staging.md) instead of replacing individual root manifests.

1. Verify the matching local installer, blockmap when required and generated manifest, signatures and packaged feed.
2. Upload `.exe` and, for differential builds, `.exe.blockmap` to `releases/<new-version>/`. Keep previously released version folders unchanged.
3. Verify stored binaries and the Worker download routes for that candidate without changing the live root manifest. If routing depends on the live manifest, use the project's staging/preview route; report any verification that cannot be done before promotion.
4. Only within authorized publication scope, replace root `latest.yml` with the verified new manifest **last**. This is publication: clients can now discover the version. Repeat this layout and order on every release.
5. Read the live manifest back, verify its version and actual download URLs, size/hash and range behavior. Test an installed old app through download, explicit restart, relaunch and data preservation. Retain old binary versions and publication evidence.

Do not cache a stale manifest indefinitely. Inspect Worker/cache rules and verify the root feed updates after promotion; treat versioned binaries as immutable. Do not claim uploaded binaries are published before root metadata changes. Report bucket keys, feed URL, version and built/verified/uploaded/published/update-tested states separately. GitHub tags, draft and Latest controls do not activate this feed.

## Switching an existing GitHub feed

An installed old app continues using its embedded GitHub provider. Publishing only to Cloudflare will not migrate it. Prepare an explicitly authorized transition release through its old channel that embeds the Cloudflare feed, or provide a verified manual installer path. Validate both old-channel → transition and transition → subsequent Cloudflare release; do not claim migration works solely because a new package contains the Worker URL. Keep signing identity and app/data paths stable.
