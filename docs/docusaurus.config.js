// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

const {themes} = require('prism-react-renderer');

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

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          lastVersion: 'current',
          versions: {
            current: {
              label: '6.0.0',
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
          {to: '/docs/intro', label: 'Get Started', position: 'left'},
          {to: '/docs/category/recipes', label: 'Recipes', position: 'left'},
          {to: '/docs/category/extensions', label: 'Extensions', position: 'left'},
          {to: '/docs/changelog', label: 'Change Log', position: 'left'},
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
              {
                label: 'Documentation',
                to: '/docs/intro',
              },
            ],
          },
          {
            title: 'Community',
            items: [
              {
                label: 'Stack Overflow',
                href: 'https://stackoverflow.com/questions/tagged/android-testify',
              },
            ],
          },
          {
            title: 'More',
            items: [
              // {
              //   label: 'Blog',
              //   to: '/blog',
              // },
              {
                label: 'GitHub',
                href: 'https://github.com/ndtp/android-testify',
              },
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
