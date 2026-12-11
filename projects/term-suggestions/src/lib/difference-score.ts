/**
 * Counts the positions at which two strings of the same length differ.
 *
 * TypeScript counterpart of `GetDifferenceScore(string dest, string src)` from the statement.
 *
 * @throws {RangeError} When the two strings do not have the same length.
 */
export function getDifferenceScore(destination: string, source: string): number {
  if (destination.length !== source.length) {
    throw new RangeError(
      `Cannot compare strings of different lengths: ${destination.length} and ${source.length}.`,
    );
  }

  let score = 0;
  for (let index = 0; index < destination.length; index++) {
    if (destination.charCodeAt(index) !== source.charCodeAt(index)) {
      score++;
    }
  }
  return score;
}
