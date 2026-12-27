---
trigger: always_on
description: Workflow to follow whenever the user asks to "release version X" in InfoCalc.
---

# Release Workflow (`release version X`)

When the user says `release version X` (where `X` is a semantic version such as `1.2.0`):

1. **Draft "What's New" Notes & Wait for Approval**
   - Inspect real changes since the previous Git tag (`git describe --tags --abbrev=0`, or `git log` if no tag exists yet).
   - Draft concise, factual `"What's New"` release notes for version `X` (for `CHANGELOG.md`, GitHub Release notes, and `fr`/`en`/`ar` entries in `src/updates/changelog.js`).
   - **Stop and wait for the user's explicit approval** of the drafted notes before modifying version files or creating a tag.

2. **Update Version, Changelogs, Tests & Builds**
   - Update `version` in `package.json` to `X` (this is the single source of truth read by `vite.config.js` / `src/version.js` and `android/app/build.gradle`).
   - Prepend the approved notes for `X` to:
     - `src/updates/changelog.js` (`BUNDLED_CHANGELOG`, matching `fr`, `en`, `ar`)
     - `CHANGELOG.md`
   - Run verification and builds:
     - `npm run lint`
     - `npm run format:check`
     - `npm test`
     - `npm run build` and `npm run web:build`
     - `npm run apk:release` (if `android/keystore.properties` is configured; otherwise `npm run apk:build` and note that it is debug-signed)

3. **Present Release Output (Never Push or Publish Without Confirmation)**
   - Provide the user with:
     - The Git tag name (`vX`)
     - Final release notes to paste/use
     - Exact build artifacts to upload (e.g., `InfoCalc-release.apk` / `WebsiteVersion/`)
   - **Never** run `git push`, `git push --tags`, `gh release create`, or publish anywhere without the user's explicit confirmation.
