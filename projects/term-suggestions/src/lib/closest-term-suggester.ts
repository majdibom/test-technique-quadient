import { findClosestWindow } from './closest-window';
import { selectFirst } from './select-first';
import type { RankedSuggestion, TermRanker } from './term-ranker';
import type { TermSuggester } from './term-suggester';

/**
 * Ranks choices by the fewest letters to replace in their closest window, then by the smallest
 * length difference with the term, then in alphabetical order.
 *
 * Choices shorter than the term are never suggested, and duplicates are suggested once.
 * An empty term, or a number of suggestions below one, yields no suggestion.
 */
export class ClosestTermSuggester implements TermSuggester, TermRanker {
  getSuggestions(
    term: string,
    choices: Iterable<string>,
    numberOfSuggestions: number,
  ): readonly string[] {
    return this.rank(term, choices, numberOfSuggestions).map((suggestion) => suggestion.value);
  }

  rank(
    term: string,
    choices: Iterable<string>,
    numberOfSuggestions: number,
  ): readonly RankedSuggestion[] {
    const limit = Math.floor(numberOfSuggestions);
    if (term.length === 0 || !(limit > 0)) {
      return [];
    }

    const suggestions: RankedSuggestion[] = [];
    for (const value of new Set(choices)) {
      const closest = findClosestWindow(term, value);
      if (closest !== null) {
        suggestions.push({
          value,
          score: closest.score,
          lengthDelta: value.length - term.length,
          match: { start: closest.start, end: closest.start + term.length },
        });
      }
    }
    return selectFirst(suggestions, limit, compareSuggestions);
  }
}

function compareSuggestions(a: RankedSuggestion, b: RankedSuggestion): number {
  if (a.score !== b.score) {
    return a.score - b.score;
  }
  if (a.lengthDelta !== b.lengthDelta) {
    return a.lengthDelta - b.lengthDelta;
  }
  return a.value < b.value ? -1 : Number(a.value > b.value);
}
