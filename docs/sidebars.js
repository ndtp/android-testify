// @ts-check

/**
 * The docs sidebar, in the order a reader needs it: what Testify is, a tutorial,
 * guides grouped by task, troubleshooting, extensions, reference and releases.
 *
 * Each page's sidebar label comes from its `sidebar_label` front matter, so keep
 * labels short (32 characters or fewer) there.
 */

/** @param {string} label @param {string} slug @param {string} description @param {any[]} items */
const category = (label, slug, description, items, collapsed = true) => ({
  type: 'category',
  label,
  collapsed,
  link: {type: 'generated-index', slug: `/category/${slug}`, description},
  items,
});

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docs: [
    'intro',
    category('Get started', 'get-started', 'Install Testify, write a test, record a baseline and review a failure.', [
      'get-started/install',
      'get-started/emulator',
      'get-started/write-a-test',
      'get-started/record-a-baseline',
      'get-started/review-a-failure',
    ], false),
    category('Guides', 'guides', 'How to do specific things with Testify, grouped by task.', [
      category('Writing tests', 'writing-tests', 'Choose what to capture and set up the screen before Testify takes the screenshot.', [
        'guides/writing-tests/view-provider',
        'guides/writing-tests/layout-resource',
        'guides/writing-tests/testify-layout-library',
        'guides/writing-tests/intents',
        'guides/writing-tests/keyboard-focus',
        'guides/writing-tests/dialogs-menus-popups',
        'guides/writing-tests/espresso',
        'guides/writing-tests/hilt',
        'guides/writing-tests/java',
      ]),
      category('Device configuration', 'device-configuration', 'Run a test in another locale, font scale or orientation.', [
        'guides/device-configuration/locale',
        'guides/device-configuration/font-scale',
        'guides/device-configuration/orientation',
      ]),
      category('Comparison and capture', 'comparison', 'Control how screenshots are captured and how they are compared with their baselines.', [
        'guides/comparison/how-comparison-works',
        'guides/comparison/tolerance',
        'guides/comparison/exclude-regions',
        'guides/comparison/custom-compare',
        'guides/comparison/capture-method',
        'guides/comparison/custom-bitmap',
        'guides/comparison/software-rendering',
      ]),
      category('Project setup', 'project-setup', 'Use Testify with library modules, test-only modules, build variants and multi-user devices.', [
        'guides/project-setup/library-projects',
        'guides/project-setup/build-types-and-flavors',
        'guides/project-setup/multi-user',
      ]),
      category('CI and devices', 'ci-and-devices', 'Run screenshot tests on CI and on Gradle Managed Devices, and choose where screenshots are stored.', [
        'guides/ci-and-devices/continuous-integration',
        'guides/ci-and-devices/gmd',
        'guides/ci-and-devices/screenshot-storage',
      ]),
    ]),
    category('Troubleshooting', 'troubleshooting', 'Find out why a test fails or a screenshot looks wrong.', [
      'troubleshooting/blank-or-incomplete-screenshots',
      'troubleshooting/layout-inspector',
      'troubleshooting/errors',
    ]),
    category('Extensions', 'extensions', 'Optional add-ons and extensions for Android Testify.', [
      category('Jetpack Compose', 'jetpack-compose', 'Create screenshot tests for @Composable functions.', [
        'extensions/compose/setup',
        'extensions/compose/test',
        'extensions/compose/compose-test-rule',
        'extensions/compose/resource-wrapping',
      ]),
      category('Accessibility checks', 'accessibility-checks', 'Use Testify Accessibility to find common errors that make an app hard to use with accessibility services.', [
        'extensions/accessibility/overview',
        'extensions/accessibility/setup',
        'extensions/accessibility/test',
      ]),
      category('Fullscreen capture', 'fullscreen-capture-method', 'Capture the entire device screen, including system UI, dialogs and menus.', [
        'extensions/fullscreen/overview',
        'extensions/fullscreen/setup',
        'extensions/fullscreen/test',
      ]),
    ]),
    category('Reference', 'reference', 'Settings and annotations, Gradle tasks and the Android Studio plugin.', [
      'reference/settings',
      'reference/gradle-tasks',
      'reference/ide-plugin',
    ]),
    category('Releases', 'releases', 'Release notes, migration guides and how Testify is versioned.', [
      'releases/changelog',
      'releases/upgrade',
      'releases/versioning',
      'releases/migrate-to-2',
      category('Older changelogs', 'older-changelogs', 'Release notes for Testify 2.0.0 and the 1.x releases.', [
        'releases/changelog-2',
        'releases/changelog-2-pre',
        'releases/changelog-1-1',
        'releases/changelog-1-0',
      ]),
    ]),
  ],
};

module.exports = sidebars;
