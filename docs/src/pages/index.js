import React from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import CodeBlock from '@theme/CodeBlock';
import Heading from '@theme/Heading';
import {
  Accessibility,
  AppWindow,
  Fullscreen,
  Layers,
  ServerCog,
  SquareTerminal,
} from 'lucide-react';

import styles from './index.module.css';

function Hero() {
  const {siteConfig} = useDocusaurusContext();
  const version = siteConfig.customFields.testifyVersion;
  return (
    <header className={`hero ${styles.hero}`}>
      <div className={`container ${styles.heroInner}`}>
        <div className={styles.heroText}>
          <p className={styles.eyebrow}>Screenshot testing for Android</p>
          <Heading as="h1" className={styles.heroTitle}>
            See every change to your UI before it ships
          </Heading>
          <p className={styles.heroLead}>
            Testify adds screenshots to your instrumentation tests, for Views and Jetpack Compose. Record a
            baseline once, and every later run fails when the screen changes.
          </p>
          <div className={styles.heroButtons}>
            <Link className={`button button--lg ${styles.primaryButton}`} to="/docs/category/get-started">
              Get started
            </Link>
            <Link className={`button button--lg ${styles.secondaryButton}`} href="https://github.com/ndtp/android-testify">
              GitHub
            </Link>
          </div>
          <div className={styles.heroSnippet}>
            <CodeBlock language="kotlin" title="app/build.gradle.kts">
              {`plugins {\n    id("dev.testify") version "${version}"\n}`}
            </CodeBlock>
          </div>
        </div>
        <Comparison />
      </div>
    </header>
  );
}

function Comparison() {
  const shots = [
    {src: useBaseUrl('/img/home/baseline.png'), label: 'Baseline', alt: 'The recorded baseline: a client details screen from the Testify sample app.'},
    {src: useBaseUrl('/img/home/diff.png'), label: 'Diff', alt: 'The diff image Testify generated after the screen changed: changed pixels in red, unchanged pixels in black.'},
  ];
  return (
    <figure className={styles.comparison}>
      <div className={styles.phones}>
        {shots.map((shot) => (
          <div key={shot.label} className={styles.phone}>
            <img src={shot.src} alt={shot.alt} width={216} height={444} />
            <span className={styles.phoneLabel}>{shot.label}</span>
          </div>
        ))}
      </div>
      <figcaption className={styles.comparisonCaption}>
        A failing test from the Testify sample app: the name, the avatar and the “client since” year changed.
      </figcaption>
    </figure>
  );
}

const STEPS = [
  {
    title: 'Write a test',
    text: 'Add a Testify rule to an instrumented test and call assertSame().',
    language: 'kotlin',
    code: `@get:Rule val rule = ScreenshotScenarioRule()

@ScreenshotInstrumentation
@Test
fun default() {
    launchActivity<MainActivity>().use {
        rule.withScenario(it).assertSame()
    }
}`,
  },
  {
    title: 'Record a baseline',
    text: 'Run the tests on your emulator and save the screenshots in your project.',
    language: 'shell-session',
    code: '$ ./gradlew app:screenshotRecord',
  },
  {
    title: 'Verify every change',
    text: 'Run the tests again. A screen that changed fails its test, and a diff shows where.',
    language: 'shell-session',
    code: '$ ./gradlew app:screenshotTest',
  },
];

function Steps() {
  return (
    <section className={styles.section}>
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>How it works</Heading>
        <ol className={styles.steps}>
          {STEPS.map((step, i) => (
            <li key={step.title} className={styles.step}>
              <span className={styles.stepNumber}>{i + 1}</span>
              <Heading as="h3">{step.title}</Heading>
              <p>{step.text}</p>
              <CodeBlock language={step.language}>{step.code}</CodeBlock>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const FEATURES = [
  {Icon: Layers, title: 'Views and Compose', text: 'Test Activities, single Views, layout resources and @Composable functions.', to: '/docs/get-started/write-a-test'},
  {Icon: SquareTerminal, title: 'Gradle tasks', text: 'Record, verify, pull and clear screenshots from the command line.', to: '/docs/reference/gradle-tasks'},
  {Icon: AppWindow, title: 'Android Studio plugin', text: 'Run tests, record baselines and reveal baseline images from the editor.', to: '/docs/reference/ide-plugin'},
  {Icon: ServerCog, title: 'CI and managed devices', text: 'Run on GitHub Actions, Bitrise, Firebase Test Lab and Gradle Managed Devices, in shards.', to: '/docs/guides/ci-and-devices/continuous-integration'},
  {Icon: Accessibility, title: 'Accessibility checks', text: 'Run the Accessibility Test Framework for Android alongside your screenshots.', to: '/docs/category/accessibility-checks'},
  {Icon: Fullscreen, title: 'Fullscreen capture', text: 'Capture the whole device screen, including system bars, dialogs and menus.', to: '/docs/category/fullscreen-capture-method'},
];

function Features() {
  return (
    <section className={`${styles.section} ${styles.sectionAlt}`}>
      <div className="container">
        <Heading as="h2" className={styles.sectionTitle}>What you can test</Heading>
        <div className={styles.features}>
          {FEATURES.map(({Icon, title, text, to}) => (
            <Link key={title} to={to} className={styles.feature}>
              <Icon className={styles.featureIcon} size={28} strokeWidth={1.75} aria-hidden="true" />
              <Heading as="h3">{title}</Heading>
              <p>{text}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout
      title={siteConfig.title}
      description="Testify adds screenshot tests to your Android instrumentation tests, for Views and Jetpack Compose, to catch visual regressions.">
      <Hero />
      <main>
        <Steps />
        <Features />
      </main>
    </Layout>
  );
}
