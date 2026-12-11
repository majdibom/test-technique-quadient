import { Component, model, output } from '@angular/core';

@Component({
  selector: 'app-suggestion-settings',
  templateUrl: './suggestion-settings.html',
  styles: ':host { display: block; }',
})
export class SuggestionSettings {
  readonly choicesText = model.required<string>();
  readonly numberOfSuggestions = model.required<number>();
  readonly restore = output();

  protected readonly numberOptions = Array.from({ length: 20 }, (_, index) => index + 1);

  protected selectNumberOfSuggestions(value: string): void {
    this.numberOfSuggestions.set(Number(value));
  }
}
