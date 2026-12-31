/**
 * The parts that only this site has: the docs kit reads them (README of the
 * kit, "The extension of a site"). The values of the site are in site.mjs.
 */
import { slashlessHref } from "@phalcon/docs-kit/lib/slashless-href.mjs";

import redirects34 from "../redirects/3.4.mjs";
import redirects42 from "../redirects/4.2.mjs";
import redirects5 from "../redirects/5.mjs";
import redirects6 from "../redirects/6.mjs";
import redirects7 from "../redirects/7.mjs";
import { apiItemMarkdown } from "./api-item-markdown.mjs";
import { mermaidFence } from "./mermaid-fence.ts";
import mkdocsHeadingIds from "./mkdocs-heading-ids.mjs";
import { slashlessLinks } from "./slashless-links.ts";

/** The rules of `_redirects`. */
export { redirectRules } from "./redirects.mjs";

/** The MDX components of the API pages and of the release history. */
export const components = {
  ApiBadge: "components/api/ApiBadge.astro",
  ApiGroup: "components/api/ApiGroup.astro",
  ApiItem: "components/api/ApiItem.astro",
  ApiList: "components/api/ApiList.astro",
  ApiTree: "components/api/ApiTree.astro",
  ApiUsedBy: "components/api/ApiUsedBy.astro",
  ApiUses: "components/api/ApiUses.astro",
  ReleaseHistory: "components/release-history/ReleaseHistory.astro",
  SourceLink: "components/api/SourceLink.astro",
};

/**
 * The heading ids of MkDocs, so that old anchors keep working; the ```mermaid
 * fences as <pre class="mermaid"> for src/scripts/mermaid.ts; the internal
 * links with no end slash.
 */
export const hastPlugins = [mkdocsHeadingIds(), mermaidFence(), slashlessLinks()];

/** The rows of the API pages in the Markdown copies. */
export const markdownComponents = { ApiItem: { revision: "1", render: apiItemMarkdown } };

/**
 * The old pages of each version. The keys keep their end slash: they are the
 * old links, and what a request looks like. The targets get the form of the
 * site, with no end slash.
 */
export const redirects = Object.fromEntries(
  Object.entries({ ...redirects7, ...redirects6, ...redirects5, ...redirects42, ...redirects34 }).map(([from, to]) => [from, slashlessHref(to)]),
);

export const scripts = ["scripts/mermaid.ts"];

export const styles = ["styles/api.css", "styles/releases.css", "styles/mermaid.css"];
