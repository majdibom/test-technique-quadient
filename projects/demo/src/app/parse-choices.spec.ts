import { parseChoices } from './parse-choices';

describe('parseChoices', () => {
  it.each([
    ['commas', 'gros,gras,graisse'],
    ['commas and spaces', 'gros, gras, graisse'],
    ['spaces', 'gros gras  graisse'],
    ['line breaks', 'gros\ngras\r\ngraisse'],
    ['tabs', 'gros\tgras\tgraisse'],
    ['leading and trailing separators', ' ,gros, gras,\ngraisse,\n'],
  ])('should split choices separated by %s', (_, text) => {
    expect(parseChoices(text)).toEqual(['gros', 'gras', 'graisse']);
  });

  it.each(['', ' ', ', ,\n'])('should find no choice in "%s"', (text) => {
    expect(parseChoices(text)).toEqual([]);
  });

  it('should lower the case of the choices, as the demo does for the term', () => {
    expect(parseChoices('Gros GRAS')).toEqual(['gros', 'gras']);
  });

  it('should keep duplicates, which the ranker suggests once', () => {
    expect(parseChoices('gros, gros')).toEqual(['gros', 'gros']);
  });
});
