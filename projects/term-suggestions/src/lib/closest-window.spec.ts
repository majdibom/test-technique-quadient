import fc from 'fast-check';
import { findClosestWindow } from './closest-window';
import { getDifferenceScore } from './difference-score';

describe('findClosestWindow', () => {
  it.each([
    ['gros', 0, 0],
    ['gras', 0, 1],
    ['graisse', 0, 2],
    ['agressif', 1, 1],
  ])('should find the closest window of "gros" in "%s"', (candidate, start, score) => {
    expect(findClosestWindow('gros', candidate)).toEqual({ start, score });
  });

  it.each(['go', 'ros', 'gro'])('should not match "%s", shorter than "gros"', (candidate) => {
    expect(findClosestWindow('gros', candidate)).toBeNull();
  });

  it('should find a term contained in the middle of a candidate', () => {
    expect(findClosestWindow('gros', 'engrosser')).toEqual({ start: 2, score: 0 });
  });

  it('should compare digits like letters', () => {
    expect(findClosestWindow('42', 'a42b')).toEqual({ start: 1, score: 0 });
  });

  it('should keep the leftmost window when several are equally close', () => {
    expect(findClosestWindow('ab', 'axay')).toEqual({ start: 0, score: 1 });
  });

  it('should match an empty term at the start without difference', () => {
    expect(findClosestWindow('', 'gros')).toEqual({ start: 0, score: 0 });
  });

  describe('properties', () => {
    const word = (maxLength: number) =>
      fc.string({ unit: fc.constantFrom('a', 'b', 'c'), maxLength });
    const windowScores = (term: string, candidate: string) =>
      Array.from({ length: candidate.length - term.length + 1 }, (_, start) =>
        getDifferenceScore(term, candidate.slice(start, start + term.length)),
      );

    it('should match only candidates at least as long as the term', () => {
      fc.assert(
        fc.property(word(6), word(10), (term, candidate) => {
          const match = findClosestWindow(term, candidate);
          return (match === null) === candidate.length < term.length;
        }),
      );
    });

    it('should return the leftmost window with the lowest score', () => {
      fc.assert(
        fc.property(word(6), word(10), (term, candidate) => {
          fc.pre(candidate.length >= term.length);
          const scores = windowScores(term, candidate);
          const lowest = Math.min(...scores);
          expect(findClosestWindow(term, candidate)).toEqual({
            start: scores.indexOf(lowest),
            score: lowest,
          });
        }),
      );
    });

    it('should score zero when the candidate contains the term', () => {
      fc.assert(
        fc.property(word(4), word(4), word(4), (prefix, term, suffix) => {
          const match = findClosestWindow(term, prefix + term + suffix);
          return match !== null && match.score === 0 && match.start <= prefix.length;
        }),
      );
    });
  });
});
