/**
 * Splits "text with [[a link|/path/]]" into parts for a template to render.
 * @param {string} text
 * @returns {{ text: string, href?: string }[]}
 */
export function linkParts(text) {
  return text.split(/(\[\[[^\]]+\]\])/).filter(Boolean).map((part) => {
    const m = part.match(/^\[\[([^|\]]+)\|([^\]]+)\]\]$/);
    return m ? { text: m[1], href: m[2] } : { text: part };
  });
}
