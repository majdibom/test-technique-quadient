/**
 * Suggests the choices that contain a term, or come closest to containing it.
 *
 * TypeScript counterpart of the `IAmTheTest` interface from the statement.
 */
export interface TermSuggester {
  /**
   * @example
   * suggester.getSuggestions('gros', ['gros', 'gras', 'graisse', 'aggressif', 'go'], 2);
   * // ['gros', 'gras']
   */
  getSuggestions(
    term: string,
    choices: Iterable<string>,
    numberOfSuggestions: number,
  ): readonly string[];
}
