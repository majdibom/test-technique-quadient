import { TestBed } from '@angular/core/testing';
import { ClosestTermSuggester } from 'term-suggestions';
import { TERM_RANKER } from './term-ranker-token';

describe('TERM_RANKER', () => {
  it('should rank with the closest term suggester by default', () => {
    expect(TestBed.inject(TERM_RANKER)).toBeInstanceOf(ClosestTermSuggester);
  });
});
