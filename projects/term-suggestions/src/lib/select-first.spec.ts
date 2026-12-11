import fc from 'fast-check';
import { selectFirst } from './select-first';

describe('selectFirst', () => {
  const ascending = (a: number, b: number) => a - b;
  const byRank = (a: { rank: number }, b: { rank: number }) => a.rank - b.rank;

  it('should select the first items in order', () => {
    expect(selectFirst([5, 1, 4, 2, 3], 3, ascending)).toEqual([1, 2, 3]);
  });

  it('should follow the order given by the comparator', () => {
    expect(selectFirst([5, 1, 4, 2, 3], 2, (a, b) => b - a)).toEqual([5, 4]);
  });

  it('should keep items that compare equal', () => {
    expect(selectFirst([2, 1, 2, 1, 3], 3, ascending)).toEqual([1, 1, 2]);
  });

  it('should select every item when there are fewer than the count', () => {
    expect(selectFirst([3, 1, 2], 5, ascending)).toEqual([1, 2, 3]);
  });

  it('should select every item for an infinite count', () => {
    expect(selectFirst([3, 1, 2], Infinity, ascending)).toEqual([1, 2, 3]);
  });

  it('should select nothing from no items', () => {
    expect(selectFirst([], 3, ascending)).toEqual([]);
  });

  it.each([0, -1])('should select nothing for a count of %i', (count) => {
    expect(selectFirst([{ rank: 2 }, { rank: 1 }], count, byRank)).toEqual([]);
  });

  it('should read any iterable once', () => {
    function* items() {
      yield* [5, 1, 4, 2, 3];
    }
    expect(selectFirst(items(), 2, ascending)).toEqual([1, 2]);
  });

  it('should leave the given items untouched', () => {
    const items = [5, 1, 4, 2, 3];
    selectFirst(items, 2, ascending);
    expect(items).toEqual([5, 1, 4, 2, 3]);
  });

  describe('properties', () => {
    it('should select the same items as a full sort', () => {
      fc.assert(
        fc.property(
          fc.array(fc.record({ rank: fc.integer({ min: -20, max: 20 }) })),
          fc.oneof(fc.nat({ max: 30 }), fc.constant(Infinity)),
          (items, count) => {
            expect(selectFirst(items, count, byRank)).toEqual(
              [...items].sort(byRank).slice(0, count),
            );
          },
        ),
      );
    });
  });
});
