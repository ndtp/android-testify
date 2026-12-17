---
sidebar_label: "Versioning"
description: "How Testify version numbers work, what each kind of release can change, and which versions these docs cover."
---

# Versioning policy

Since 2.0.0, Testify follows [Semantic Versioning](https://semver.org/). Each version number is `MAJOR.MINOR.PATCH`:

| Release | Example | What it can change |
|---|---|---|
| Major | `6.0.0` | Anything, including breaking API changes. Read the [changelog](changelog.md) before upgrading. |
| Minor | `6.1.0` | New features and improvements that don't break existing code. |
| Patch | `6.0.1` | Bug fixes that don't break existing code. |

Testify doesn't publish alpha, beta or release candidate builds anymore. The pre-release versions in the [2.0.0](changelog-2-pre.md) and [1.x](changelog-1-0.md) changelogs come from before this policy.

The Testify library, the Gradle plugin and the extensions share one version number. The Android Studio plugin is versioned separately.

## Which versions these docs cover

This site documents the latest release. The version menu also has the previous major version, and its *Older versions* link lists the documentation for earlier releases.

The site is updated when a release ships, so it can lag behind the `main` branch on GitHub.

See the [_Testify embraces Semantic Versioning_](/blog/semantic-versioning) blog post for the background to this policy.
