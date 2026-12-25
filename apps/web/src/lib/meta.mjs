const MAX = 155;
const DANGLING = /\s(and|or|the|a|an|of|to|for|in|on|with|by|vs|from|at|as|than|your|is|are|that|but|plus|how|what|why|when|which)$/i;

/**
 * Shortens a meta description to 155 characters at a sentence or clause, never in the middle of a word.
 * @param {string} text
 */
export function fitDescription(text) {
  const s = text.replace(/\s+/g, ' ').trim();
  if (s.length <= MAX) return s;
  const head = s.slice(0, MAX - 1);
  const sentence = Math.max(...['. ', '? ', '! '].map((x) => head.lastIndexOf(x)));
  if (sentence >= 90) return head.slice(0, sentence + 1);
  const clause = Math.max(...[', ', '; ', ': ', ' — ', ' ('].map((x) => head.lastIndexOf(x)));
  let cut = clause >= 90 ? head.slice(0, clause) : head.slice(0, head.lastIndexOf(' '));
  while (DANGLING.test(cut)) cut = cut.replace(DANGLING, '');
  return `${cut.replace(/[\s,;:—-]+$/, '')}.`;
}
