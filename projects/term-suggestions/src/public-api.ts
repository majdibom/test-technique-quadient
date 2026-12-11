/*
 * Public API Surface of term-suggestions
 */

export { ClosestTermSuggester } from './lib/closest-term-suggester';
export { getDifferenceScore } from './lib/difference-score';
export type { RankedSuggestion, TermRanker } from './lib/term-ranker';
export type { TermSuggester } from './lib/term-suggester';
