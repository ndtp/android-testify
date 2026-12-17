# Publishing

Testify is published to the Maven Central Repository via GitHub Actions.

- Update the `testify` version in [build.gradle](https://github.com/Shopify/android-testify/blob/main/build.gradle#L33) and commit the version bump
- Create a new release on Github. This will invoke the publish Github action and automatically build, sign, and upload to the OSSRH staging repository.
- Promotion from OSSRH to Central Repository requires a manual review for validation before becoming publicly available

## Docs

The docs site describes the latest release, not `main`, so it's deployed by hand after each release. Until then, `main`'s docs keep naming the last release. Once the new version is on Maven Central:

1. Set `TESTIFY_VERSION` in `docs/docusaurus.config.js`. It sets the version menu label and the homepage snippet.
2. Bump the version in the docs snippets. `yarn lint` lists every one that doesn't match `TESTIFY_VERSION`. Notes such as "in Testify 6.0.0 and earlier" describe old releases: leave them alone.
3. Update the requirements table in `docs/docs/get-started/install.md` from the CHANGELOG: Java, Kotlin, Android Gradle Plugin, `minSdk` and `compileSdk`.
4. Re-capture the console output on `docs/docs/reference/gradle-tasks.md` from the Flix sample.
5. For a major release, add a section to `docs/docs/releases/upgrade.md`, and keep the previous release's docs in the version menu. Don't run `docs:version` on the release branch: it copies `docs/docs`, which by now describes the new release. Take the snapshot from the commit the live site was built from instead:
   1. Find that commit. The latest `gh-pages` commit message names it: "Deploy website - based on <commit>".
   2. Check it out in a worktree, and in its `docs` folder run `yarn install` and `yarn docusaurus docs:version <old version>`.
   3. Copy `versioned_docs/version-<old version>/`, `versioned_sidebars/version-<old version>-sidebars.json` and the new `versions.json` entry into the release branch, then fix anything that doesn't build. If that snapshot predates the current site structure or Docusaurus version, it may not be worth fixing: list the old version on `docs/src/pages/versions.md` instead, linking its Markdown on GitHub.
   4. If a version leaves the version menu, add it to *Documentation versions* (`docs/src/pages/versions.md`) and to `REMOVED_VERSIONS` in `docs/src/theme/NotFound/Content/index.js`, so its old URLs point readers there.
6. In `docs`, run `yarn lint` and `yarn build`, then `GIT_USER=<your GitHub user> yarn deploy`.
