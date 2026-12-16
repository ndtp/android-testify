/*
 * Wraps the theme's DocCard layout to show line icons on index cards instead of
 * the default emoji (🗃 for a category, 📄 for a page, 🔗 for an external link).
 *
 * DocCard/Layout isn't on Docusaurus's list of safe components to swizzle, but
 * this wrapper only replaces the `icon` prop the layout already takes. If a
 * Docusaurus upgrade renames that prop, the cards fall back to the emoji.
 */
import React from 'react';
import Layout from '@theme-original/DocCard/Layout';
import isInternalUrl from '@docusaurus/isInternalUrl';
import {ExternalLink, FileText, FolderOpen} from 'lucide-react';

function iconFor(item, href) {
  const props = {size: 22, strokeWidth: 1.75, 'aria-hidden': true, className: 'doc-card-icon'};
  if (item?.type === 'category') {
    return <FolderOpen {...props} />;
  }
  return isInternalUrl(href) ? <FileText {...props} /> : <ExternalLink {...props} />;
}

export default function LayoutWrapper(props) {
  return <Layout {...props} icon={iconFor(props.item, props.href)} />;
}
