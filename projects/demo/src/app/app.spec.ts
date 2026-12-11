import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type { RankedSuggestion, TermRanker } from 'term-suggestions';
import { App } from './app';
import { TERM_RANKER } from './term-ranker-token';

describe('App', () => {
  const statementChoices = 'gros, gras, graisse, agressif, go, ros, gro';

  const page = (fixture: ComponentFixture<App>) => fixture.nativeElement as HTMLElement;
  const termField = (fixture: ComponentFixture<App>) =>
    page(fixture).querySelector('#term') as HTMLInputElement;
  const choicesField = (fixture: ComponentFixture<App>) =>
    page(fixture).querySelector('#choices') as HTMLTextAreaElement;
  const numberField = (fixture: ComponentFixture<App>) =>
    page(fixture).querySelector('#number-of-suggestions') as HTMLSelectElement;
  const text = (element: Element | null) =>
    (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const labelOf = (fixture: ComponentFixture<App>, field: HTMLElement) =>
    text(page(fixture).querySelector(`label[for="${field.id}"]`));
  const suggestions = (fixture: ComponentFixture<App>) =>
    Array.from(page(fixture).querySelectorAll('li'), text);
  const status = (fixture: ComponentFixture<App>) =>
    text(page(fixture).querySelector('[role="status"]'));

  async function render(): Promise<ComponentFixture<App>> {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return fixture;
  }

  async function type(
    fixture: ComponentFixture<App>,
    field: HTMLInputElement | HTMLTextAreaElement,
    value: string,
  ): Promise<void> {
    field.value = value;
    field.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function select(fixture: ComponentFixture<App>, value: string): Promise<void> {
    numberField(fixture).value = value;
    numberField(fixture).dispatchEvent(new Event('change'));
    await fixture.whenStable();
  }

  it('should introduce the page', async () => {
    const fixture = await render();
    const introduction = page(fixture).querySelector('h1 + p');

    expect(text(page(fixture).querySelector('h1'))).toBe('Suggestions de termes');
    expect(text(introduction)).toBe(
      'Tapez un terme : les choix les plus proches s’affichent, classés comme le demande l’énoncé.',
    );
    expect(introduction?.textContent).toContain('terme :');
  });

  it('should group the search and the settings in labelled regions', async () => {
    const fixture = await render();

    const regions = Array.from(page(fixture).querySelectorAll('section'), (section) =>
      text(page(fixture).querySelector(`#${section.getAttribute('aria-labelledby')}`)),
    );
    expect(regions).toEqual(['Recherche', 'Réglages']);
  });

  it('should label every field', async () => {
    const fixture = await render();
    const hint = page(fixture).querySelector(
      `#${choicesField(fixture).getAttribute('aria-describedby')}`,
    );

    expect(labelOf(fixture, termField(fixture))).toBe('Terme');
    expect(labelOf(fixture, choicesField(fixture))).toBe('Choix');
    expect(text(hint)).toBe('Séparés par des virgules, des espaces ou des retours à la ligne.');
    expect(labelOf(fixture, numberField(fixture))).toBe('Nombre de suggestions');
  });

  it('should show the example of the statement on load', async () => {
    const fixture = await render();

    expect(termField(fixture).value).toBe('gros');
    expect(choicesField(fixture).value).toBe(statementChoices);
    expect(numberField(fixture).value).toBe('2');
    expect(suggestions(fixture)).toEqual([
      'gros contient le terme, même longueur',
      'gras 1 lettre à remplacer, même longueur',
    ]);
    expect(status(fixture)).toBe('2 suggestions');
  });

  it('should update the suggestions as the term is typed', async () => {
    const fixture = await render();

    await type(fixture, termField(fixture), 'graisse');

    expect(suggestions(fixture)).toEqual([
      'graisse contient le terme, même longueur',
      'agressif 4 lettres à remplacer, 1 lettre de plus',
    ]);
  });

  it('should highlight the closest window of each suggestion', async () => {
    const fixture = await render();

    await type(fixture, termField(fixture), 'gres');

    const marks = Array.from(page(fixture).querySelectorAll('li mark'), text);
    expect(suggestions(fixture)).toEqual([
      'agressif contient le terme, 4 lettres de plus',
      'gras 1 lettre à remplacer, même longueur',
    ]);
    expect(marks).toEqual(['gres', 'gras']);
  });

  it('should ignore case and surrounding spaces in the term', async () => {
    const fixture = await render();

    await type(fixture, termField(fixture), '  GROS ');

    expect(suggestions(fixture)).toEqual([
      'gros contient le terme, même longueur',
      'gras 1 lettre à remplacer, même longueur',
    ]);
  });

  it('should suggest among the choices as they are edited', async () => {
    const fixture = await render();

    await type(fixture, choicesField(fixture), 'Grue, gris\ngros');

    expect(suggestions(fixture)).toEqual([
      'gros contient le terme, même longueur',
      'gris 1 lettre à remplacer, même longueur',
    ]);
  });

  it('should offer from 1 to 20 suggestions', async () => {
    const fixture = await render();

    const options = Array.from(numberField(fixture).options, (option) => option.value);
    expect(options).toEqual(Array.from({ length: 20 }, (_, index) => String(index + 1)));
  });

  it('should show the chosen number of suggestions', async () => {
    const fixture = await render();

    await select(fixture, '3');

    expect(suggestions(fixture)).toEqual([
      'gros contient le terme, même longueur',
      'gras 1 lettre à remplacer, même longueur',
      'agressif 1 lettre à remplacer, 4 lettres de plus',
    ]);
  });

  it('should restore the example of the statement', async () => {
    const fixture = await render();
    await type(fixture, termField(fixture), 'gris');
    await type(fixture, choicesField(fixture), 'grue');
    await select(fixture, '5');

    (page(fixture).querySelector('button') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(termField(fixture).value).toBe('gros');
    expect(choicesField(fixture).value).toBe(statementChoices);
    expect(numberField(fixture).value).toBe('2');
    expect(suggestions(fixture)).toEqual([
      'gros contient le terme, même longueur',
      'gras 1 lettre à remplacer, même longueur',
    ]);
  });

  it.each([
    ['agressif', 'Une suggestion'],
    ['suggestion', 'Aucune suggestion'],
    ['   ', ''],
  ])('should announce the number of suggestions for "%s"', async (term, announcement) => {
    const fixture = await render();

    await type(fixture, termField(fixture), term);

    expect(status(fixture)).toBe(announcement);
  });

  it('should leave out the list when there is no suggestion', async () => {
    const fixture = await render();

    await type(fixture, termField(fixture), 'suggestion');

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
    expect(suggestions(fixture)).toEqual(['fake 3 lettres à remplacer, même longueur']);
  });
});
