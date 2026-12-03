/**
 * Prefixes root-relative links in Markdown and MDX bodies with the site's base
 * path, so `[text](/lessons/x)` keeps working under a GitHub Pages project path.
 * External links, protocol-relative links, and in-page anchors are untouched.
 *
 * @param {{ base: string }} options
 */
export default function rehypeBaseLinks({ base }) {
  const prefix = base.replace(/\/+$/, '');

  const visit = (node) => {
    const href = node.type === 'element' && node.tagName === 'a' ? node.properties?.href : null;
    if (
      prefix &&
      typeof href === 'string' &&
      href.startsWith('/') &&
      !href.startsWith('//') &&
      href !== prefix &&
      !href.startsWith(`${prefix}/`)
    ) {
      node.properties.href = `${prefix}${href}`;
    }
    node.children?.forEach(visit);
  };

  return (tree) => visit(tree);
}
