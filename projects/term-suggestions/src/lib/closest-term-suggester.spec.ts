import fc from 'fast-check';
import { ClosestTermSuggester } from './closest-term-suggester';
import { findClosestWindow } from './closest-window';
import { getDifferenceScore } from './difference-score';

describe('ClosestTermSuggester', () => {
  const suggester = new ClosestTermSuggester();
  const statementChoices = ['gros', 'gras', 'graisse', 'agressif', 'go', 'ros', 'gro'];

  describe('statement examples', () => {
    it('should suggest "gros" then "gras" for "gros"', () => {
      expect(suggester.getSuggestions('gros', statementChoices, 2)).toEqual(['gros', 'gras']);
    });

    it('should give the same answer with the "aggressif" spelling of the interface comment', () => {
      const choices = ['gros', 'gras', 'graisse', 'aggressif', 'go'];

      expect(suggester.getSuggestions('gros', choices, 2)).toEqual(['gros', 'gras']);
    });

    it('should rank every similar choice and leave out the shorter ones', () => {
      expect(suggester.getSuggestions('gros', statementChoices, 10)).toEqual([
        'gros',
        'gras',
        'agressif',
        'graisse',
      ]);
    });
  });

  describe('ranking details', () => {
    it('should detail the score, length difference and closest window of each suggestion', () => {
      expect(suggester.rank('gros', statementChoices, 10)).toEqual([
        { value: 'gros', score: 0, lengthDelta: 0, match: { start: 0, end: 4 } },
        { value: 'gras', score: 1, lengthDelta: 0, match: { start: 0, end: 4 } },
        { value: 'agressif', score: 1, lengthDelta: 4, match: { start: 1, end: 5 } },
        { value: 'graisse', score: 2, lengthDelta: 3, match: { start: 0, end: 4 } },
      ]);
    });

    it('should rank nothing for an empty term', () => {
      expect(suggester.rank('', statementChoices, 2)).toEqual([]);
    });
  });

  describe('ordering', () => {
    it('should prefer the closest length when scores are equal', () => {
      expect(suggester.getSuggestions('gros', ['agressif', 'gras'], 2)).toEqual([
        'gras',
        'agressif',
      ]);
    });

    it('should prefer a lower score over a closer length', () => {
      expect(suggester.getSuggestions('gros', ['grai', 'agressif'], 2)).toEqual([
        'agressif',
        'grai',
      ]);
    });

    it('should sort alphabetically when score and length are equal', () => {
      expect(suggester.getSuggestions('ab', ['ac', 'aa', 'ad'], 3)).toEqual(['aa', 'ac', 'ad']);
    });

    it('should compare digits like letters', () => {
      expect(suggester.getSuggestions('42', ['x41', '142', 'a4', '7'], 3)).toEqual([
        '142',
        'x41',
        'a4',
      ]);
    });
  });

  describe('inputs', () => {
    it('should suggest a duplicated choice once', () => {
      expect(suggester.getSuggestions('gros', ['gros', 'gras', 'gros'], 2)).toEqual([
        'gros',
        'gras',
      ]);
    });

    it('should accept any iterable of choices', () => {
      expect(suggester.getSuggestions('gros', new Set(['gras', 'gros']), 1)).toEqual(['gros']);
    });

    it('should return fewer suggestions when fewer choices are similar', () => {
      expect(suggester.getSuggestions('gros', ['gras', 'go'], 5)).toEqual(['gras']);
    });

    it('should round a fractional number of suggestions down', () => {
      expect(suggester.getSuggestions('gros', statementChoices, 2.9)).toEqual(['gros', 'gras']);
    });

    it.each([
      ['an empty term', '', statementChoices, 2],
      ['no choices', 'gros', [], 2],
      ['zero suggestions', 'gros', statementChoices, 0],
      ['a negative number of suggestions', 'gros', statementChoices, -1],
      ['a number of suggestions that is not a number', 'gros', statementChoices, Number.NaN],
    ])('should suggest nothing for %s', (_, term, choices, numberOfSuggestions) => {
      expect(suggester.getSuggestions(term, choices, numberOfSuggestions)).toEqual([]);
    });
  });

  describe('properties', () => {
    const word = (maxLength: number) =>
      fc.string({ unit: fc.constantFrom('a', 'b', 'c'), maxLength });
    const term = word(4).filter((value) => value.length > 0);
    const choices = fc.array(word(8), { maxLength: 15 });
    const numberOfSuggestions = fc.integer({ min: 1, max: 20 });
    const isSimilar = (searched: string, value: string) =>
      findClosestWindow(searched, value) !== null;
    const precedes = (searched: string, a: string, b: string) => {
      const scoreA = findClosestWindow(searched, a)?.score ?? Infinity;
      const scoreB = findClosestWindow(searched, b)?.score ?? Infinity;
      if (scoreA !== scoreB) {
        return scoreA < scoreB;
      }
      return a.length !== b.length ? a.length < b.length : a < b;
    };

    it('should only suggest distinct choices at least as long as the term', () => {
      fc.assert(
        fc.property(term, choices, numberOfSuggestions, (searched, values, count) => {
          const suggestions = suggester.getSuggestions(searched, values, count);

          expect(suggestions.length).toBeLessThanOrEqual(count);
          expect(new Set(suggestions).size).toBe(suggestions.length);
          for (const suggestion of suggestions) {
            expect(values).toContain(suggestion);
            expect(suggestion.length).toBeGreaterThanOrEqual(searched.length);
          }
        }),
      );
    });

    it('should return suggestions in ranking order', () => {
      fc.assert(
        fc.property(term, choices, numberOfSuggestions, (searched, values, count) => {
          let previous: string | undefined;
          for (const current of suggester.getSuggestions(searched, values, count)) {
            if (previous !== undefined) {
              expect(precedes(searched, previous, current)).toBe(true);
            }
            previous = current;
          }
        }),
      );
    });

    it('should leave out only choices ranked after the last suggestion', () => {
      fc.assert(
        fc.property(term, choices, numberOfSuggestions, (searched, values, count) => {
          const suggestions = suggester.getSuggestions(searched, values, count);
          const last = suggestions.at(-1);
          const leftOut = values.filter(
            (value) => isSimilar(searched, value) && !suggestions.includes(value),
          );

          for (const value of leftOut) {
            expect(suggestions.length).toBe(count);
            expect(last !== undefined && precedes(searched, last, value)).toBe(true);
          }
        }),
      );
    });

    it('should suggest exactly the ranked values', () => {
      fc.assert(
        fc.property(term, choices, numberOfSuggestions, (searched, values, count) => {
          const ranked = suggester.rank(searched, values, count).map(({ value }) => value);

          expect(suggester.getSuggestions(searched, values, count)).toEqual(ranked);
        }),
      );
    });

    it('should detail a window whose differences match the score', () => {
      fc.assert(
        fc.property(term, choices, numberOfSuggestions, (searched, values, count) => {
          for (const { value, score, lengthDelta, match } of suggester.rank(
            searched,
            values,
            count,
          )) {
            expect(match.end - match.start).toBe(searched.length);
            expect(getDifferenceScore(searched, value.slice(match.start, match.end))).toBe(score);
            expect(lengthDelta).toBe(value.length - searched.length);
          }
        }),
      );
    });
  });
});
