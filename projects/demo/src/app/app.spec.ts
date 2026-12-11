import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type { RankedSuggestion, TermRanker } from 'term-suggestions';
import { App } from './app';
import { TERM_RANKER } from './term-ranker-token';

describe('App', () => {
  const page = (fixture: ComponentFixture<App>) => fixture.nativeElement as HTMLElement;
  const input = (fixture: ComponentFixture<App>) =>
    page(fixture).querySelector('input') as HTMLInputElement;
  const text = (element: Element | null) =>
    (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const suggestions = (fixture: ComponentFixture<App>) =>
    Array.from(page(fixture).querySelectorAll('li'), text);
  const status = (fixture: ComponentFixture<App>) =>
    text(page(fixture).querySelector('[role="status"]'));

  async function render(): Promise<ComponentFixture<App>> {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return fixture;
  }

  async function type(fixture: ComponentFixture<App>, term: string): Promise<void> {
    input(fixture).value = term;
    input(fixture).dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  it('should render the page title', async () => {
    const fixture = await render();

    expect(text(page(fixture).querySelector('h1'))).toBe('Suggestions de termes');
  });

  it('should label the term field and describe the choices it is compared with', async () => {
    const fixture = await render();
    const field = input(fixture);
    const label = page(fixture).querySelector(`label[for="${field.id}"]`);
    const hint = page(fixture).querySelector(`#${field.getAttribute('aria-describedby')}`);

    expect(text(label)).toBe('Terme');
    expect(text(hint)).toBe(
      'Les 2 choix les plus proches parmi ceux de l’énoncé : gros, gras, graisse, agressif, go, ros, gro.',
    );
  });

  it('should show the answer of the statement for "gros" on load', async () => {
    const fixture = await render();

    expect(input(fixture).value).toBe('gros');
    expect(suggestions(fixture)).toEqual(['gros contient le terme', 'gras 1 lettre à remplacer']);
    expect(status(fixture)).toBe('2 suggestions');
  });

  it('should update the suggestions as the term is typed', async () => {
    const fixture = await render();

    await type(fixture, 'graisse');

    expect(suggestions(fixture)).toEqual([
      'graisse contient le terme',
      'agressif 4 lettres à remplacer',
    ]);
  });

  it('should highlight the closest window of each suggestion', async () => {
    const fixture = await render();

    await type(fixture, 'gres');

    const marks = Array.from(page(fixture).querySelectorAll('li mark'), text);
    expect(suggestions(fixture)).toEqual([
      'agressif contient le terme',
      'gras 1 lettre à remplacer',
    ]);
    expect(marks).toEqual(['gres', 'gras']);
  });

  it('should ignore case and surrounding spaces in the term', async () => {
    const fixture = await render();

    await type(fixture, '  GROS ');

    expect(suggestions(fixture)).toEqual(['gros contient le terme', 'gras 1 lettre à remplacer']);
  });

  it.each([
    ['agressif', 'Une suggestion'],
    ['suggestion', 'Aucune suggestion'],
    ['   ', ''],
  ])('should announce the number of suggestions for "%s"', async (term, announcement) => {
    const fixture = await render();

    await type(fixture, term);

    expect(status(fixture)).toBe(announcement);
  });

  it('should leave out the list when there is no suggestion', async () => {
    const fixture = await render();

    await type(fixture, 'suggestion');

    expect(page(fixture).querySelector('ol')).toBeNull();
  });

  it('should rank the choices with the provided ranker', async () => {
    const fake: RankedSuggestion = {
      value: 'fake',
      score: 3,
      lengthDelta: 0,
      match: { start: 0, end: 4 },
    };
    const ranker: TermRanker = { rank: vi.fn(() => [fake]) };
    TestBed.configureTestingModule({ providers: [{ provide: TERM_RANKER, useValue: ranker }] });

    const fixture = await render();

    expect(ranker.rank).toHaveBeenCalledWith(
      'gros',
      ['gros', 'gras', 'graisse', 'agressif', 'go', 'ros', 'gro'],
      2,
    );
    expect(suggestions(fixture)).toEqual(['fake 3 lettres à remplacer']);
  });
});
