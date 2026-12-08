import type { ReactNode } from "react";

// Articles, short conjunctions and prepositions stay lower case inside a title ("Our Founder and Spiritual Head").
const minorWords = new Set(["a", "an", "and", "as", "at", "but", "by", "for", "from", "in", "into", "nor", "of", "on", "onto", "or", "per", "so", "than", "the", "to", "via", "vs", "with", "yet"]);

/**
 * Title Case for headings and navigation: every main word starts with a capital, as the client asked
 * (December 2026). Words that already carry a capital (names, "H.E.", "RSS") and words that start with
 * a digit ("21-foot") are left exactly as written, and nothing is ever lowered. A heading that is a
 * single sentence loses its closing full stop; headings made of several short sentences keep theirs.
 */
export function titleCase(text: string): string {
  const single = text.endsWith(".") && !/[.!?]\s/.test(text.slice(0, -1));
  const source = single ? text.slice(0, -1) : text;
  const tokens = source.split(/(\s+)/);
  const words = tokens.filter((token) => token.trim());
  let index = -1;
  let previous = "";
  return tokens
    .map((token) => {
      if (!token.trim()) return token;
      index += 1;
      const after = previous;
      previous = token;
      if (/\p{Lu}/u.test(token) || /^\P{L}*\d/u.test(token)) return token;
      const bare = token.toLowerCase().replace(/[^\p{L}]/gu, "");
      const opensClause = index === 0 || index === words.length - 1 || /[.:?!—–]$/.test(after);
      if (!opensClause && minorWords.has(bare)) return token;
      return token.replace(/\p{L}/u, (letter) => letter.toLocaleUpperCase("en"));
    })
    .join("");
}

/** Title-cases a heading when it is plain text; markup is passed through untouched. */
export function headingCase(node: ReactNode): ReactNode {
  return typeof node === "string" ? titleCase(node) : node;
}
