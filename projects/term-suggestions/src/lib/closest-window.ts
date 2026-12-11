import { getDifferenceScore } from './difference-score';

export interface WindowMatch {
  readonly start: number;
  readonly score: number;
}

export function findClosestWindow(term: string, candidate: string): WindowMatch | null {
  const lastStart = candidate.length - term.length;
  if (lastStart < 0) {
    return null;
  }

  let closest: WindowMatch = {
    start: 0,
    score: getDifferenceScore(term, candidate.slice(0, term.length)),
  };
  for (let start = 1; start <= lastStart && closest.score > 0; start++) {
    const score = getDifferenceScore(term, candidate.slice(start, start + term.length));
    if (score < closest.score) {
      closest = { start, score };
    }
  }
  return closest;
}
