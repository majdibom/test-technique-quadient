import fc from 'fast-check';
import { getDifferenceScore } from './difference-score';

describe('getDifferenceScore', () => {
  it.each([
    ['gros', 'gros', 0],
    ['gros', 'gras', 1],
    ['gros', 'gres', 1],
    ['gros', 'grai', 2],
    ['gros', 'abcd', 4],
    ['', '', 0],
  ])('should score "%s" against "%s" as %i', (destination, source, expected) => {
    expect(getDifferenceScore(destination, source)).toBe(expected);
  });

  it('should reject strings of different lengths', () => {
    expect(() => getDifferenceScore('gros', 'gro')).toThrow(RangeError);
  });

  describe('properties', () => {
    const wordsOfSameLength = fc.nat({ max: 12 }).chain((length) => {
      const word = fc.string({
        unit: fc.constantFrom('a', 'b', 'c'),
        minLength: length,
        maxLength: length,
      });
      return fc.tuple(word, word, word);
    });

    it('should be zero only for identical strings', () => {
      fc.assert(
        fc.property(wordsOfSameLength, ([a, b]) => (getDifferenceScore(a, b) === 0) === (a === b)),
      );
    });

    it('should be symmetric', () => {
      fc.assert(
        fc.property(
          wordsOfSameLength,
          ([a, b]) => getDifferenceScore(a, b) === getDifferenceScore(b, a),
        ),
      );
    });

    it('should stay between zero and the length of the strings', () => {
      fc.assert(
        fc.property(wordsOfSameLength, ([a, b]) => {
          const score = getDifferenceScore(a, b);
          return score >= 0 && score <= a.length;
        }),
      );
    });

    it('should satisfy the triangle inequality', () => {
      fc.assert(
        fc.property(
          wordsOfSameLength,
          ([a, b, c]) =>
            getDifferenceScore(a, c) <= getDifferenceScore(a, b) + getDifferenceScore(b, c),
        ),
      );
    });
  });
});
