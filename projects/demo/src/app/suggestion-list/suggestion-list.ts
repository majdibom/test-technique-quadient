import { I18nPluralPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import type { RankedSuggestion } from 'term-suggestions';

@Component({
  selector: 'app-suggestion-list',
  imports: [I18nPluralPipe],
  templateUrl: './suggestion-list.html',
  styleUrl: './suggestion-list.css',
})
export class SuggestionList {
  readonly term = input.required<string>();
  readonly suggestions = input.required<readonly RankedSuggestion[]>();

  protected readonly items = computed(() =>
    this.suggestions().map(({ value, score, lengthDelta, match }) => ({
      value,
      score,
      lengthDelta,
      before: value.slice(0, match.start),
      matched: value.slice(match.start, match.end),
      after: value.slice(match.end),
    })),
  );

  protected readonly statusMessages = {
    '=0': 'Aucune suggestion',
    '=1': 'Une suggestion',
    other: '# suggestions',
  };

  protected readonly scoreMessages = {
    '=0': 'contient le terme',
    '=1': '1 lettre à remplacer',
    other: '# lettres à remplacer',
  };

  protected readonly lengthMessages = {
    '=0': 'même longueur',
    '=1': '1 lettre de plus',
    other: '# lettres de plus',
  };
}
