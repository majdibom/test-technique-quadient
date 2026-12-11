import { InjectionToken } from '@angular/core';
import { ClosestTermSuggester, type TermRanker } from 'term-suggestions';

export const TERM_RANKER = new InjectionToken<TermRanker>('TERM_RANKER', {
  providedIn: 'root',
  factory: () => new ClosestTermSuggester(),
});
