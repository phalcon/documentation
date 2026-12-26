/**
 * The markers of the versions: `<Since v="6.1" />` and
 * `<Since v="6.1" type="changed" />` (src/components/Since.astro).
 *
 * A major with one set of documentation (`CONSOLIDATED` in site.mjs) covers
 * all its minors. A text with no marker is correct for all of them.
 */

/** The text of each type of marker. */
const LABELS = {
  added: (v) => `${v}+`,
  changed: (v) => `Changed in ${v}`,
};

/**
 * @param {{ v?: string, type?: string }} props
 * @returns {string} The text of the marker, for example `6.1+`.
 */
export function sinceLabel({ v, type = "added" }) {
  if (!/^\d+\.\d+$/.test(v ?? "")) {
    throw new Error(`<Since>: "${v}" is not a version with a major and a minor, for example "6.1"`);
  }

  if (!Object.hasOwn(LABELS, type)) {
    throw new Error(`<Since>: "${type}" is not a type: ${Object.keys(LABELS).join(", ")}`);
  }

  return LABELS[type](v);
}

/**
 * The marker in the Markdown copy of a page. nimbus drops a component that
 * has no Markdown renderer.
 *
 * @param {{ attrs: Record<string, string | boolean>, children: string }} context
 * @returns {string}
 */
export function sinceMarkdown({ attrs }) {
  return `(${sinceLabel(attrs)})`;
}

/**
 * The markers of a page that its folder cannot have: a wrong version or type,
 * the version of another major, or a minor that is not released.
 *
 * @param {string} text - The MDX text of the page.
 * @param {string} folder - The version of the folder, for example "6".
 * @param {{ version: string, status?: string }[]} releases - src/data/releases.ts.
 * @returns {string[]}
 */
export function sinceProblems(text, folder, releases) {
  const major = folder.split(".")[0];
  const released = releases
    .filter(({ version, status }) => status !== "preview" && version.split(".")[0] === major)
    .map(({ version }) => Number(version.split(".")[1]));
  const latest = Math.max(-1, ...released);

  return [...text.matchAll(/<Since\b([^>]*)>/g)].flatMap(([marker, attributes]) => {
    const props = Object.fromEntries([...attributes.matchAll(/(\w+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));

    try {
      sinceLabel(props);
    } catch (error) {
      return [error.message];
    }

    const [markerMajor, minor] = props.v.split(".");

    if (markerMajor !== major) {
      return [`${marker} is not a version of v${major}`];
    }

    return Number(minor) > latest ? [`${marker} is not released`] : [];
  });
}
