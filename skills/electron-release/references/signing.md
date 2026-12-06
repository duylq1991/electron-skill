# Code signing for local Electron releases

Read this for signing setup, publisher changes, signed packaging or updater signature errors. Keep local builds, private source, release assets on the selected GitHub/Cloudflare destination and manual upload. Signing credentials are independent of GitHub upload authentication. This procedure configures an application's signing; this skill repository contains no certificate and cannot issue a trusted identity.

## Discover the signing mode

Inspect installed electron-builder/electron-updater versions, their schemas, existing signing hooks, target OS, expected publisher and the last installed release. Record one mode: `official-signed`, `self-signed`, `unsigned-test` (only when explicitly requested), or `unresolved`. Prefer the existing official identity. If no official identity is available, default to creating or reusing a project-specific self-signed code-signing identity and sign the build; do not silently produce unsigned output. If the task explicitly requires public CA trust, self-signing does not satisfy it: report that requirement as blocked while preparing the self-signed candidate separately.

Choose an available identity mechanism with the user: an existing CA-issued code-signing identity in the Windows certificate store/hardware token, an approved cloud signing service, or a supported certificate file where export is permitted. A document-signing/HTTPS certificate is not automatically a code-signing certificate. Self-signed certificates provide a signature but no public publisher trust; label every such handoff clearly. They can support internal distribution with managed trust, but ordinary recipient machines do not trust them automatically. Check service eligibility, supported countries, identity validation and current costs before recommending a purchase; do not assume Azure eligibility for a Vietnamese individual or company.

Keep keys, PFX files, PINs, passwords and cloud credentials outside source, release maps, packaged resources and logs. Use the existing secure credential mechanism or session environment; never ask the user to paste secrets into chat. Do not export a hardware-backed key to simplify the workflow. Adding signing does not require Actions or a cross-repo PAT.

## Windows fallback: self-sign when no official identity exists

This is the default fallback for Windows packaging, not a request to buy a certificate or leave the artifact unsigned. Reuse the project's recorded self-signed certificate and private key across builds. Resolve the publisher from existing project identity; do not generate a new certificate every release or impersonate a CA-validated publisher. Record mode, subject, thumbprint, expiry and secure key location in project evidence, without credentials. If the key is missing or expired, plan identity rotation and test the older updater rather than replacing it silently.

When no identity exists, create one in the current user's Personal certificate store using Windows PowerShell with the PKI module. Adapt the subject to the project before execution. This example creates a non-exportable local key; it does not install trust or sign any file by itself:

```powershell
$selfSignCert = New-SelfSignedCertificate -Type CodeSigningCert `
  -Subject 'CN=Your App Local Signing' `
  -FriendlyName 'Your App self-signed code signing' `
  -CertStoreLocation 'Cert:\CurrentUser\My' `
  -KeyAlgorithm RSA -KeyLength 3072 -HashAlgorithm SHA256 `
  -KeyUsage DigitalSignature -KeyExportPolicy NonExportable `
  -NotAfter (Get-Date).AddYears(2)
$selfSignCert | Select-Object Subject, Thumbprint, NotAfter
```

Check for the recorded certificate before running creation; never rerun creation on each build. For a local store-backed build, select the exact thumbprint through the installed builder's supported certificate selector (v26: `win.signtoolOptions.certificateSha1`), set the actual publisher and keep signature validation enabled. Certificate selection uses a thumbprint even though the file signature should use SHA-256. Apply the same build ordering and final-byte integrity checks as official signing. If portability/backup is required, choose an exportable key at creation and export an encrypted PFX using a secure password prompt and `Export-PfxCertificate`; keep it outside source/artifacts with restricted access. A non-exportable key cannot later be backed up as a PFX.

Export only the public certificate with `Export-Certificate` when a controlled test or managed deployment needs it. Do not automatically add it to Trusted Root/Trusted Publishers on the developer's or recipient's machine. Establish trust only within an explicitly authorized test profile or managed deployment, after independently checking the expected certificate thumbprint. Never distribute the private key/PFX to app users or disable Windows security/updater verification to make self-signing work.

On an untrusted machine, Authenticode/SignTool may report an untrusted chain despite an embedded signature. Report that trust failure explicitly; do not count it as `signature verified` or treat all non-Valid results as expected. Check the embedded signer against the recorded identity and validate integrity; establish full signature validity on an authorized isolated profile with the certificate trusted. The verification command below remains a strict trusted-machine check. Test old-to-new updates under the recipient's actual trust policy: a self-signed installer is not guaranteed to pass electron-updater's signature checks on an ordinary machine.

Handoff must say `self-signed`, expected signer/thumbprint, chain/trust result, timestamp result and update-test result. Public upload, if requested, does not confer trust. A later switch to an official certificate requires a separately tested identity transition.

## Windows: configure for the installed builder

Use the installed version's schema and documentation. As checked on 2026-12-06, the official documentation labels v26 stable and v27 next/unreleased. Do not upgrade the toolchain just to add signing or copy next-version options into v26.

- v26 uses `win.signtoolOptions` for certificate-store/file/custom signing and `win.azureSignOptions` for Azure signing. These mechanisms are alternatives, not settings to combine. Where supported, certificate-file credentials use `CSC_LINK` and `CSC_KEY_PASSWORD`; store/token/cloud signing needs its own provider configuration.
- v27 next moves these settings under `win.sign` with a signer type. Its `forceCodeSigning` also has broader notarization/update-manifest requirements. Check the migration guide if the application actually uses v27; do not assume v26 and v27 flags have identical effects.

For a v26 certificate-store setup, merge only this fragment into the existing configuration, replacing the example identity with the certificate's actual publisher. It is not a complete builder config:

```json
{
  "forceCodeSigning": true,
  "win": {
    "signtoolOptions": {
      "certificateSubjectName": "YOUR_LEGAL_PUBLISHER",
      "publisherName": ["YOUR_LEGAL_PUBLISHER"]
    },
    "verifyUpdateCodeSignature": true
  }
}
```

Confirm the store contains the intended certificate and accessible private key; use an explicit supported selector when identities are ambiguous. Configure SHA-256 and a provider-supported timestamp service according to the installed signer; inspect the resulting timestamp. A required-signing build should fail when identity is unavailable. Build with `--publish never`. Let electron-builder sign application executables and installer during packaging, before it finalizes blockmap and update metadata. Signing an EXE afterward changes its bytes: rebuild the complete release bundle instead of patching hashes manually.

Preserve update signature validation. Never resolve a mismatch with `verifyUpdateCodeSignature: false` or a bypass callback. Certificate renewal and publisher-name changes need an old-installed-version-to-new-version test: the older client's embedded publisher policy governs acceptance. Do not assume changing only the new build's allowed publishers updates existing clients. Design any identity transition against the actual updater version and retain a recovery path.

## Verify Windows signatures separately from integrity

On Windows, inspect both the final NSIS installer and the packaged main executable, plus other binaries the signing policy covers. Substitute the exact paths, not a recursive wildcard:

```powershell
$signature = Get-AuthenticodeSignature -LiteralPath 'D:\artifacts\1.0.3\App-Setup-1.0.3-x64.exe'
$signature | Select-Object Status, StatusMessage,
  @{Name='Publisher';Expression={$_.SignerCertificate.Subject}},
  @{Name='Thumbprint';Expression={$_.SignerCertificate.Thumbprint}},
  @{Name='TimestampSigner';Expression={$_.TimeStamperCertificate.Subject}}
if ($signature.Status -ne 'Valid') { throw 'Installer signature is not valid on this machine.' }
```

Compare the signer to the independently expected identity; `Valid` alone does not establish the correct publisher. If Windows SDK SignTool is installed, also run `signtool verify /pa /all /v <exact-exe-path>` and check its exit code, chain and timestamp. Missing verification tooling, offline trust/revocation failures or an unverified timestamp are unresolved evidence, not a pass. A trusted timestamp is distinct from the file modification time.

Then run [the bundle verifier](../scripts/verify-release.cjs) against the final signed bytes. It checks checksums/metadata, not Authenticode. Record artifact path/hash, tool result, signer identity, thumbprint and timestamp evidence outside the three-file upload folder. Verify remote downloaded bytes after upload when practical. On a disposable profile, test the prior installed release downloading and accepting the signed update, reopening at the new version and preserving data.

Report `signed`, `signature verified`, `integrity verified`, and `update tested` separately. SmartScreen reputation is another observation: even valid OV/EV signatures may show warnings for a new binary. Do not promise warning-free installation, recommend EV solely to bypass SmartScreen, or instruct users to disable OS security.

## macOS scope

If no official Apple identity exists, use a project-specific local signing identity or ad-hoc signing only for a clearly labelled local/test candidate supported by the installed builder. Do not claim this supplies Developer ID trust, notarization or working macOS auto-update; these remain unresolved until tested with a suitable identity. Do not apply the Windows self-signed trust procedure to macOS.

For trusted direct distribution, configure Developer ID signing and Apple notarization using the installed builder's supported credential mechanism on macOS. Preserve hardened runtime and project-specific entitlements; do not substitute ad-hoc signing for a trusted distribution identity. Signing, notarization and stapling are separate evidence. Inspect the app with `codesign --verify --deep --strict --verbose=2 <app>` and `codesign -dv --verbose=4 <app>`, assess with `spctl --assess --type execute --verbose=4 <app>`, and validate a stapled ticket with `xcrun stapler validate <app-or-dmg>` as applicable. Test the actual distribution artifact and old-to-new update on macOS; Windows verification cannot establish these outcomes. Preserve the appropriate ZIP/DMG and platform metadata rather than applying the Windows three-file model.

## Research and authority

Reviewed 2026-12-06. Recheck version-sensitive guidance before implementation:

- [Agents Inc updater skill](https://github.com/agents-inc/skills/blob/main/src/skills/desktop-updates-electron-updater/SKILL.md): useful separation of platform signing needs and signature-error handling; not a detailed identity provisioning guide.
- [awesome-copilot release skill](https://github.com/github/awesome-copilot/blob/main/skills/github-release/SKILL.md) and [Freepik release skill](https://github.com/freepik-company/knowledge-agent/blob/main/.claude/skills/release/SKILL.md): release preparation and version/notes discipline, not Authenticode implementations. Git tag signing is distinct from binary signing. Do not import their one-repo/tag/publish workflow.
- [electron-builder v26 Windows configuration](https://www.electron.build/v26/docs/api/app-builder-lib.interface.windowsconfiguration/) and [v27 configuration changes](https://www.electron.build/docs/migration/v27-config-changes/): schema authority for the matching version.
- [Electron signing](https://www.electronjs.org/docs/latest/tutorial/code-signing): platform and macOS signing/notarization overview. Its Windows EV-only/no-warning claims conflict with current Microsoft guidance; use Microsoft's Windows guidance below for those claims.
- [Microsoft signing options](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options) and [SmartScreen reputation](https://learn.microsoft.com/windows/apps/package-and-deploy/smartscreen-reputation): OV/EV/cloud choices and the distinction between valid signatures and reputation. No fixed pricing or warning-removal guarantee is part of this skill.

Self-signing commands: [New-SelfSignedCertificate](https://learn.microsoft.com/en-us/powershell/module/pki/new-selfsignedcertificate), [Export-PfxCertificate](https://learn.microsoft.com/en-us/powershell/module/pki/export-pfxcertificate), and [SignTool](https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool).
