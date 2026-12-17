/**
 * The 404 page. Replaces the theme's NotFound/Content so readers who follow a
 * link to a removed docs version, or to a page that has gone, get a way back.
 */
import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useIsBrowser from '@docusaurus/useIsBrowser';
import {useLocation} from '@docusaurus/router';
import Heading from '@theme/Heading';

// Docs versions no longer built into the site. Keep in step with src/pages/versions.md.
const REMOVED_VERSIONS = ['4.0.0', '3.2.3', '2.0.0', '2.0.0-alpha01', '1.2.0-alpha01'];

export default function NotFoundContent({className}) {
  const {pathname} = useLocation();
  const docsRoot = useBaseUrl('/docs/');
  // Every missing path is served the same prebuilt 404.html, so match the path only
  // after hydration: the first client render must match the server's.
  const isBrowser = useIsBrowser();
  const removed = isBrowser && REMOVED_VERSIONS.find((v) => pathname.startsWith(`${docsRoot}${v}/`) || pathname === `${docsRoot}${v}`);

  return (
    <main className={clsx('container margin-vert--xl', className)}>
      <div className="row">
        <div className="col col--6 col--offset-3">
          <Heading as="h1" className="hero__title">
            {removed ? `The ${removed} docs have moved` : 'Page not found'}
          </Heading>
          {removed ? (
            <p>
              The documentation for Testify {removed} is no longer published on this site. It's still
              available as Markdown on GitHub: see <Link to="/versions">Documentation versions</Link>.
            </p>
          ) : (
            <p>There's no page at this address. It may have moved, or the link may be wrong.</p>
          )}
          <ul>
            <li>
              <Link to="/docs/intro">Read the current docs</Link>
            </li>
            <li>
              <Link to="/versions">Find the docs for another version</Link>
            </li>
            <li>
              <Link to="https://github.com/ndtp/android-testify/issues">Report a broken link</Link>
            </li>
          </ul>
        </div>
      </div>
    </main>
  );
}
