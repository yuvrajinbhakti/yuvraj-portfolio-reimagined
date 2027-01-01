/*
 * What one side of the live demo looks like, as something to draw.
 *
 * Apart from pairSession, which brings ot-core with it: the hero is drawn once
 * at build time and once as the page loads, and neither should wait for, or
 * carry, the library.
 */

/**
 * A text cut into the pieces it is drawn as: a new piece wherever the author
 * changes, and wherever a caret stands.
 *
 * @param {string} text
 * @param {Array<string | null>} authors  who wrote each character
 * @param {Record<string, number | null>} carets  by whose it is
 * @returns {Array<{ text: string, author: string | null } | { caret: string }>}
 */
export const piecesOf = (text, authors, carets = {}) => {
  const standing = Object.entries(carets).filter(([, at]) => at !== null && at !== undefined);
  const pieces = [];
  let open = null;

  const characters = Array.from(text);
  for (let index = 0; index <= characters.length; index += 1) {
    for (const [whose, at] of standing) {
      if (at !== index) continue;
      pieces.push({ caret: whose });
      open = null;
    }
    if (index === characters.length) break;

    if (open === null || open.author !== authors[index]) {
      open = { text: '', author: authors[index] };
      pieces.push(open);
    }
    open.text += characters[index];
  }
  return pieces;
};

/** Both sides holding the same text, with nothing on the wire. */
export const atRest = (text) => {
  const side = { text, pieces: [{ text, author: null }], selection: null };
  return { you: side, them: side, packets: [], cut: false, settled: true };
};
