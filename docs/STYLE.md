# Docs style guide

How to write pages for the Testify docs site, so they read as one site. Rules marked **(checked)** are checked by `yarn lint`, which runs on every pull request that changes `docs/docs`. It only reads files: it doesn't build or deploy the site.

The versioned docs (`versioned_docs/`) and the blog are records of their time: don't restyle them.

## Voice

- Write to the reader as "you", in the present tense and the active voice.
- **Open with the task.** The first two sentences say what the reader will do or learn, for example "Run your screenshot tests on a Gradle Managed Device". Leave the background for later.
- Keep sentences short. One idea per sentence; one task per page.
- **No filler (checked):** *easily*, *simply*, *seamless(ly)*, *obviously*, *of course*, *just*. If something is easy, the steps will show it.
- Use gender-neutral language: *they*, *them*, *their*.
- Say what's true for the current release. Version history belongs in the changelog and the upgrade guide.

## Titles, headings and labels

- **Task page titles are imperative, in sentence case (checked):** "Record a baseline", "Set a matching tolerance", not "Recording baselines" or "Tolerance". Overview, reference and changelog pages can use nouns. The check covers `get-started/`, `guides/`, `troubleshooting/` and `extensions/`; if a title starts with a verb it doesn't know, add the verb to `IMPERATIVE` in `scripts/style-rules.mjs`.
- **Headings go down one level at a time (checked):** the page title is H1, then H2, then H3. Use sentence case.
- **Every page has a `description` (checked)**, one sentence, shown in search results and on index cards.
- **`sidebar_label` is at most 32 characters (checked).** Use a short form of the title: "Test composables that use Hilt" is "Composables that use Hilt".

## Terminology (checked)

| Use | Not |
|---|---|
| `ScreenshotRule` | `ScreenshotTestRule` |
| SD card | SDCard, SD Card, SDCARD |
| Gradle Managed Device | Gradle managed device |
| Changelog | Change Log |
| IntelliJ | Intellij |
| Gradle | gradle, in prose. Code, file names and console output keep their own case. |

Also use: Jetpack Compose, Android Studio, Android Gradle Plugin (AGP after the first use), Apple silicon, and `minSdk`, `compileSdk` in code style.

The changelog and the migration guides record names as they were, so the terminology and filler checks skip them.

## Code

- **Every code block names its language (checked):** `kotlin`, `groovy`, `toml`, `xml`, `shell-session` for commands with output, `text` for error messages and file trees.
- **Name the file in the block's title (checked),** not in a bold line above it:

  ````md
  ```kotlin title="app/build.gradle.kts"
  ````

- **Console output is real and short (checked: at most 40 lines).** Copy it from a real run with the current release, and keep only the lines that matter. Start commands with `$ `.
- Show the Kotlin DSL first. When a page shows a build file, show Groovy too, in tabs. Add a version catalog tab where readers declare a dependency.
- **Snippets install the current release (checked):** the version in `TESTIFY_VERSION` in `docusaurus.config.js`. The release notes and upgrade guides under `releases/` can name older versions.

## Tabs (checked)

Give recurring tab sets a `groupId`, so a reader's choice carries across pages, and keep the values and order below:

| `groupId` | Values, in order |
|---|---|
| `gradle-dsl` | `kotlin` (Kotlin DSL), `groovy` (Groovy), `catalog` (Version catalog) |
| `rule` | `scenario` (`ScreenshotScenarioRule`), `rule` (`ScreenshotRule`) |
| `toolkit` | `compose` (Jetpack Compose), `views` (Views) |
| `cpu` | `x86_64` (Intel and AMD), `arm64` (Apple silicon) |

A one-off tab set that matches none of these doesn't need a `groupId`. To add a group, add it here and to `TAB_GROUPS` in `scripts/style-rules.mjs`.

## Links

- Link to other pages by their relative `.md` path, such as `[Record a baseline](../get-started/record-a-baseline.md)`, so the build checks the link.
- **Link text says where the link goes (checked):** use the page or section title, never "here" or "this page".
- **External links are plain Markdown links (checked).** The site adds the arrow icon to every external link in a page. Don't add `<OpenNew />` or an icon by hand.

## Admonitions (checked)

Use them sparingly: at most one per section.

| Type | Use it for |
|---|---|
| `:::tip` | A shortcut or a better way to do something |
| `:::note` | Background the reader can skip |
| `:::warning` | Something that makes tests fail, flaky or slow. Not `:::caution`, which Docusaurus is removing |
| `:::danger` | Something that loses work, such as overwriting baselines |

## Images

- Use real screenshots and diffs from the sample apps. Never fake output.
- **Give every image alt text (checked)** that says what it shows.

## Exceptions

To allow one exception, put this on the line before it, naming the rule from the check's output:

```mdx
{/* style-ignore: filler */}
```

## Checking your changes

From `docs/`:

```shell-session
$ yarn lint
55 pages checked: no problems.
```

Then build the site with `yarn build`. It fails on a broken link, and warns about a `.md` link it can't resolve.

The lists behind the checks, such as the terms, filler words, misspellings and title verbs, live in `scripts/style-rules.mjs`. The docs audit (`audit/measure.mjs`) reads the same lists, so its scores and `yarn lint` agree. Change this guide and that file together.
