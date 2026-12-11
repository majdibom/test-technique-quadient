import { Component, signal } from '@angular/core';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { SuggestionSettings } from './suggestion-settings';

@Component({
  imports: [SuggestionSettings],
  template: `
    <app-suggestion-settings
      [(choicesText)]="choicesText"
      [(numberOfSuggestions)]="numberOfSuggestions"
      (restore)="restoreCount.set(restoreCount() + 1)"
    />
  `,
})
class Host {
  readonly choicesText = signal('gros, gras');
  readonly numberOfSuggestions = signal(2);
  readonly restoreCount = signal(0);
}

describe('SuggestionSettings', () => {
  const page = (fixture: ComponentFixture<Host>) => fixture.nativeElement as HTMLElement;
  const choicesField = (fixture: ComponentFixture<Host>) =>
    page(fixture).querySelector('#choices') as HTMLTextAreaElement;
  const numberField = (fixture: ComponentFixture<Host>) =>
    page(fixture).querySelector('#number-of-suggestions') as HTMLSelectElement;
  const text = (element: Element | null) =>
    (element?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const labelOf = (fixture: ComponentFixture<Host>, field: HTMLElement) =>
    text(page(fixture).querySelector(`label[for="${field.id}"]`));

  async function render(): Promise<ComponentFixture<Host>> {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return fixture;
  }

  it('should label every field', async () => {
    const fixture = await render();
    const hint = page(fixture).querySelector(
      `#${choicesField(fixture).getAttribute('aria-describedby')}`,
    );

    expect(labelOf(fixture, choicesField(fixture))).toBe('Choix');
    expect(text(hint)).toBe('Séparés par des virgules, des espaces ou des retours à la ligne.');
    expect(labelOf(fixture, numberField(fixture))).toBe('Nombre de suggestions');
  });

  it('should offer from 1 to 20 suggestions', async () => {
    const fixture = await render();

    const options = Array.from(numberField(fixture).options, (option) => option.value);
    expect(options).toEqual(Array.from({ length: 20 }, (_, index) => String(index + 1)));
  });

  it('should show the values of its parent, and follow their changes', async () => {
    const fixture = await render();

    expect(choicesField(fixture).value).toBe('gros, gras');
    expect(numberField(fixture).value).toBe('2');

    fixture.componentInstance.choicesText.set('grue');
    fixture.componentInstance.numberOfSuggestions.set(7);
    await fixture.whenStable();

    expect(choicesField(fixture).value).toBe('grue');
    expect(numberField(fixture).value).toBe('7');
  });

  it('should update the choices of its parent as they are typed', async () => {
    const fixture = await render();

    choicesField(fixture).value = 'grue, gris';
    choicesField(fixture).dispatchEvent(new Event('input'));
    await fixture.whenStable();

    expect(fixture.componentInstance.choicesText()).toBe('grue, gris');
  });

  it('should update the number of suggestions of its parent as it is chosen', async () => {
    const fixture = await render();

    numberField(fixture).value = '5';
    numberField(fixture).dispatchEvent(new Event('change'));
    await fixture.whenStable();

    expect(fixture.componentInstance.numberOfSuggestions()).toBe(5);
  });

  it('should ask its parent to restore the example of the statement', async () => {
    const fixture = await render();

    (page(fixture).querySelector('button') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(fixture.componentInstance.restoreCount()).toBe(1);
  });
});
