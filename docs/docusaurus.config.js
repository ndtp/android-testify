// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

const {themes} = require('prism-react-renderer');

// The version shown in the version menu and in the homepage install snippet.
const TESTIFY_VERSION = '7.0.0';

const sidebars = require('./sidebars.js');

/**
 * A top-bar link to a docs section that stays highlighted on every page in the
 * section, not only on its index. The pattern is built from `sidebars.js`: the
 * folders of the section's pages and the slugs of its categories.
 * @param {string} label @param {string} slug
 */
function sectionLink(label, slug) {
  const section = sidebars.docs.find((item) => item.link?.slug === `/category/${slug}`);
  if (!section) throw new Error(`No sidebar category with slug ${slug}`);
  const folders = new Set();
  const slugs = new Set();
  const walk = (item) => {
    if (typeof item === 'string') folders.add(item.split('/')[0]);
    else if (item.type === 'doc') folders.add(item.id.split('/')[0]);
    else if (item.type === 'category') {
      if (item.link?.slug) slugs.add(item.link.slug.replace('/category/', ''));
      item.items.forEach(walk);
    }
  };
  walk(section);
  const alt = (set) => [...set].join('|');
  return {
    to: `/docs/category/${slug}`,
    label,
    position: 'left',
    activeBaseRegex: `/docs/((${alt(folders)})/|category/(${alt(slugs)})$)`,
  };
}

const lightCodeTheme = themes.github;
const darkCodeTheme = themes.oceanicNext;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Android Testify',
  tagline: 'Add screenshots to your Android tests',
  onBrokenLinks: 'throw',
  favicon: 'img/favicon.ico',

  // GitHub Pages
  baseUrl: '/android-testify/',
  url: 'https://ndtp.github.io/',
  organizationName: 'ndtp',
  projectName: 'android-testify',
  deploymentBranch: 'gh-pages',
  trailingSlash: false,

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  themes: ['@docusaurus/theme-mermaid'],
  clientModules: [require.resolve('./src/clientModules/fonts.js')],
  customFields: {
    testifyVersion: TESTIFY_VERSION,
  },

  plugins: [
    [
      '@docusaurus/plugin-client-redirects',
      {
        // Pages moved in the restructure of #346. Keep these so old links and
        // search results still land on the right page.
        redirects: [
          {from: '/docs/category/recipes', to: '/docs/category/guides'},
          {from: '/docs/changelog', to: '/docs/releases/changelog'},
          {from: '/docs/errors', to: '/docs/troubleshooting/errors'},
          {from: '/docs/get-started/configuring-an-emulator', to: '/docs/get-started/emulator'},
          {from: '/docs/get-started/set-up-intellij-plugin', to: '/docs/reference/ide-plugin'},
          {from: '/docs/get-started/setup', to: '/docs/get-started/install'},
          {from: '/docs/get-started/update-baseline', to: '/docs/get-started/record-a-baseline'},
          {from: '/docs/get-started/use-gradle-plugin', to: '/docs/reference/gradle-tasks'},
          {from: '/docs/get-started/verify-tests', to: '/docs/get-started/review-a-failure'},
          {from: '/docs/migration', to: '/docs/releases/migrate-to-2'},
          {from: '/docs/recipes/blank-or-incomplete-screenshots', to: '/docs/troubleshooting/blank-or-incomplete-screenshots'},
          {from: '/docs/recipes/build-types-and-flavors', to: '/docs/guides/project-setup/build-types-and-flavors'},
          {from: '/docs/recipes/capture-method', to: '/docs/guides/comparison/capture-method'},
          {from: '/docs/recipes/continuous-integration', to: '/docs/guides/ci-and-devices/continuous-integration'},
          {from: '/docs/recipes/custom-bitmap', to: '/docs/guides/comparison/custom-bitmap'},
          {from: '/docs/recipes/custom-compare', to: '/docs/guides/comparison/custom-compare'},
          {from: '/docs/recipes/dialogs-menus-popups', to: '/docs/guides/writing-tests/dialogs-menus-popups'},
          {from: '/docs/recipes/espresso', to: '/docs/guides/writing-tests/espresso'},
          {from: '/docs/recipes/exclude-regions', to: '/docs/guides/comparison/exclude-regions'},
          {from: '/docs/recipes/font-scale', to: '/docs/guides/device-configuration/font-scale'},
          {from: '/docs/recipes/gmd', to: '/docs/guides/ci-and-devices/gmd'},
          {from: '/docs/recipes/hilt', to: '/docs/guides/writing-tests/hilt'},
          {from: '/docs/recipes/intents', to: '/docs/guides/writing-tests/intents'},
          {from: '/docs/recipes/java', to: '/docs/guides/writing-tests/java'},
          {from: '/docs/recipes/keyboard-focus', to: '/docs/guides/writing-tests/keyboard-focus'},
          {from: '/docs/recipes/layout-inspector', to: '/docs/troubleshooting/layout-inspector'},
          {from: '/docs/recipes/layout-resource', to: '/docs/guides/writing-tests/layout-resource'},
          {from: '/docs/recipes/library-projects', to: '/docs/guides/project-setup/library-projects'},
          {from: '/docs/recipes/locale', to: '/docs/guides/device-configuration/locale'},
          {from: '/docs/recipes/multi-user', to: '/docs/guides/project-setup/multi-user'},
          {from: '/docs/recipes/orientation', to: '/docs/guides/device-configuration/orientation'},
          {from: '/docs/recipes/screenshot-storage', to: '/docs/guides/ci-and-devices/screenshot-storage'},
          {from: '/docs/recipes/sdcard', to: '/docs/guides/ci-and-devices/screenshot-storage'},
          {from: '/docs/recipes/software-rendering', to: '/docs/guides/comparison/software-rendering'},
          {from: '/docs/recipes/testify-layout-library', to: '/docs/guides/writing-tests/testify-layout-library'},
          {from: '/docs/recipes/tolerance', to: '/docs/guides/comparison/tolerance'},
          {from: '/docs/recipes/view-provider', to: '/docs/guides/writing-tests/view-provider'},
          {from: '/docs/settings', to: '/docs/reference/settings'},
        ],
      },
    ],
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          lastVersion: 'current',
          versions: {
            current: {
              label: TESTIFY_VERSION,
            },
          },
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/ndtp/android-testify/edit/main/docs/',
          showLastUpdateTime: true,
        },
        blog: {
          showReadingTime: true,
          editUrl: 'https://github.com/ndtp/android-testify/edit/main/docs/',
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
        sitemap: {
          changefreq: 'weekly',
          priority: 0.5,
          ignorePatterns: ['/tags/**'],
          filename: 'sitemap.xml',
        },
        gtag: {
          trackingID: 'G-WTHTCD3QE5',
          anonymizeIP: false,
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      image: 'img/social-card.png',
      algolia: {
        // The application ID provided by Algolia
        appId: 'HRW7HBODJM',

        // Public API key: it is safe to commit it
        apiKey: 'cb1ccf3c9d6658b87862a1a8c51aef00',

        indexName: 'android-testify',

        // Search only the docs version being read.
        contextualSearch: true,
      },
      navbar: {
        title: 'Android Testify',
        logo: {
          alt: 'Android Testify Logo',
          src: 'img/logo.svg',
        },
        items: [
          sectionLink('Get started', 'get-started'),
          sectionLink('Guides', 'guides'),
          sectionLink('Extensions', 'extensions'),
          sectionLink('Reference', 'reference'),
          {to: 'blog', label: 'Blog', position: 'left'},
          {
            type: 'docsVersionDropdown',
            position: 'right',
            dropdownItemsAfter: [{to: '/versions', label: 'Older versions'}],
          },
          {
            href: 'https://github.com/ndtp/android-testify',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Docs',
            items: [
              {label: 'Get started', to: '/docs/category/get-started'},
              {label: 'Guides', to: '/docs/category/guides'},
              {label: 'Reference', to: '/docs/category/reference'},
              {label: 'Changelog', to: '/docs/releases/changelog'},
            ],
          },
          {
            title: 'Community',
            items: [
              {label: 'Blog', to: '/blog'},
              {label: 'Stack Overflow', href: 'https://stackoverflow.com/questions/tagged/android-testify'},
              {label: 'Report an issue', href: 'https://github.com/ndtp/android-testify/issues'},
            ],
          },
          {
            title: 'Download',
            items: [
              {label: 'Maven Central', href: 'https://central.sonatype.com/namespace/dev.testify'},
              {label: 'JetBrains Marketplace', href: 'https://plugins.jetbrains.com/plugin/19166-android-testify--screenshot-instrumentation-tests'},
              {label: 'GitHub', href: 'https://github.com/ndtp/android-testify'},
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} ndtp. Built with Docusaurus.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
        additionalLanguages: ['groovy', 'bash', 'java', 'shell-session', 'toml', 'properties'],
      },
    }),
};

module.exports = config;
