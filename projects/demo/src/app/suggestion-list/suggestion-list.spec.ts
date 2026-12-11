import { TestBed } from '@angular/core/testing';
import type { RankedSuggestion } from 'term-suggestions';
import { SuggestionList } from './suggestion-list';

describe('SuggestionList', () => {
  const gros: RankedSuggestion = {
    value: 'gros',
    score: 0,
    lengthDelta: 0,
    match: { start: 0, end: 4 },
  };
  const gross: RankedSuggestion = {
    value: 'gross',
    score: 0,
    lengthDelta: 1,
    match: { start: 0, end: 4 },
  };
  const agressif: RankedSuggestion = {
    value: 'agressif',
    score: 1,
    lengthDelta: 4,
    match: { start: 1, end: 5 },
  };
  const graisse: RankedSuggestion = {
    value: 'graisse',
    score: 2,
    lengthDelta: 3,
    match: { start: 0, end: 4 },
  };

  const text = (element: Element | null) =>
    (element?.textContent ?? '').replace(/\s+/g, ' ').trim();

  async function render(
    term: string,
    suggestions: readonly RankedSuggestion[],
  ): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(SuggestionList);
    fixture.componentRef.setInput('term', term);
    fixture.componentRef.setInput('suggestions', suggestions);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('should list the suggestions in the given order, with what separates them from the term', async () => {
    const list = await render('gros', [gros, gross, agressif, graisse]);

    expect(Array.from(list.querySelectorAll('li'), text)).toEqual([
      'gros contient le terme, même longueur',
      'gross contient le terme, 1 lettre de plus',
      'agressif 1 lettre à remplacer, 4 lettres de plus',
      'graisse 2 lettres à remplacer, 3 lettres de plus',
    ]);
  });

  it('should highlight the closest window of each suggestion', async () => {
    const list = await render('gros', [agressif, graisse]);

    expect(Array.from(list.querySelectorAll('li mark'), text)).toEqual(['gres', 'grai']);
  });

  it.each([
    [[gros, agressif], '2 suggestions'],
    [[gros], 'Une suggestion'],
    [[], 'Aucune suggestion'],
  ])('should announce the number of suggestions', async (suggestions, announcement) => {
    const list = await render('gros', suggestions);

    expect(text(list.querySelector('[role="status"]'))).toBe(announcement);
  });

  it('should announce nothing while no term is searched', async () => {
    const list = await render('', []);

    expect(text(list.querySelector('[role="status"]'))).toBe('');
  });

  it('should leave out the list when there is no suggestion', async () => {
    const list = await render('gros', []);

    expect(list.querySelector('ol')).toBeNull();
  });
});
