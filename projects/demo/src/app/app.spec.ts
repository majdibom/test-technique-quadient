import { type ComponentFixture, TestBed } from '@angular/core/testing';
import type { RankedSuggestion, TermRanker } from 'term-suggestions';
import { App } from './app';
import { TERM_RANKER } from './term-ranker-token';

describe('App', () => {
  const statementChoices = 'gros, gras, graisse, agressif, go, ros, gro';
  const statementAnswer = [
    'gros contient le terme, même longueur',
    'gras 1 lettre à remplacer, même longueur',
  ];

  const page = (fixture: ComponentFixture<App>) => fixture.nativeElement as HTMLElement;
  const termField = (fixture: ComponentFixture<App>) =>
    page(fixture).querySelector('#term') as HTMLInputElement;
  const choicesField = (fixture: ComponentFixture<App>) =>
    page(fixture).querySelector('#choices') as HTMLTextAreaElement;
  const numberField = (fixture: ComponentFixture<App>) =>
    page(fixture).querySelector('#number-of-suggestions') as HTMLSelectElement;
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

  it('should label the term field', async () => {
    const fixture = await render();

    expect(text(page(fixture).querySelector(`label[for="${termField(fixture).id}"]`))).toBe(
      'Terme',
    );
  });

  it('should show the example of the statement on load', async () => {
    const fixture = await render();

    expect(termField(fixture).value).toBe('gros');
    expect(choicesField(fixture).value).toBe(statementChoices);
    expect(numberField(fixture).value).toBe('2');
    expect(suggestions(fixture)).toEqual(statementAnswer);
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

  it('should ignore case and surrounding spaces in the term', async () => {
    const fixture = await render();

    await type(fixture, termField(fixture), '  GROS ');

    expect(suggestions(fixture)).toEqual(statementAnswer);
  });

  it('should announce nothing when the term is blank', async () => {
    const fixture = await render();

    await type(fixture, termField(fixture), '   ');

    expect(status(fixture)).toBe('');
    expect(suggestions(fixture)).toEqual([]);
  });

  it('should suggest among the choices as they are edited', async () => {
    const fixture = await render();

    await type(fixture, choicesField(fixture), 'Grue, gris\ngros');

    expect(suggestions(fixture)).toEqual([
      'gros contient le terme, même longueur',
      'gris 1 lettre à remplacer, même longueur',
    ]);
  });

  it('should show the chosen number of suggestions', async () => {
    const fixture = await render();

    await select(fixture, '3');

    expect(suggestions(fixture)).toEqual([
      ...statementAnswer,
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
    expect(suggestions(fixture)).toEqual(statementAnswer);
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
