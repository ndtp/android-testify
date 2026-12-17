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
5. For a major release, add a section to `docs/docs/releases/upgrade.md`, and run `yarn docusaurus docs:version <old version>` to keep the previous docs in the version menu.
6. In `docs`, run `yarn lint` and `yarn build`, then `GIT_USER=<your GitHub user> yarn deploy`.
