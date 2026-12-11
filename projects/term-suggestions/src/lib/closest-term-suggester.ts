import { findClosestWindow } from './closest-window';
import type { TermSuggester } from './term-suggester';

interface Candidate {
  readonly value: string;
  readonly score: number;
  readonly lengthDelta: number;
}

/**
 * Ranks choices by the fewest letters to replace in their closest window, then by the smallest
 * length difference with the term, then in alphabetical order.
 *
 * Choices shorter than the term are never suggested, and duplicates are suggested once.
 * An empty term, or a number of suggestions below one, yields no suggestion.
 */
export class ClosestTermSuggester implements TermSuggester {
  getSuggestions(
    term: string,
    choices: Iterable<string>,
    numberOfSuggestions: number,
  ): readonly string[] {
    const limit = Math.floor(numberOfSuggestions);
    if (term.length === 0 || !(limit > 0)) {
      return [];
    }

    const candidates: Candidate[] = [];
    for (const value of new Set(choices)) {
      const match = findClosestWindow(term, value);
      if (match !== null) {
        candidates.push({ value, score: match.score, lengthDelta: value.length - term.length });
      }
    }
    return candidates
      .sort(compareCandidates)
      .slice(0, limit)
      .map((candidate) => candidate.value);
  }
}

function compareCandidates(a: Candidate, b: Candidate): number {
  if (a.score !== b.score) {
    return a.score - b.score;
  }
  if (a.lengthDelta !== b.lengthDelta) {
    return a.lengthDelta - b.lengthDelta;
  }
  return a.value < b.value ? -1 : Number(a.value > b.value);
}
