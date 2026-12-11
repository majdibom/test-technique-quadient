/**
 * A suggestion with the details of how closely it matches the term.
 */
export interface RankedSuggestion {
  readonly value: string;
  /** Letters to replace in the closest window of `value`. */
  readonly score: number;
  /** Number of characters `value` has beyond the length of the term. */
  readonly lengthDelta: number;
  /** Bounds of the closest window in `value`, `end` excluded as with `String.prototype.slice`. */
  readonly match: { readonly start: number; readonly end: number };
}

/**
 * Ranks choices in the same order as a `TermSuggester`, keeping the details of each match.
 */
export interface TermRanker {
  rank(
    term: string,
    choices: Iterable<string>,
    numberOfSuggestions: number,
  ): readonly RankedSuggestion[];
}
