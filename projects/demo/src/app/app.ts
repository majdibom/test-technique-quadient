import { I18nPluralPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { parseChoices } from './parse-choices';
import { TERM_RANKER } from './term-ranker-token';

const STATEMENT_EXAMPLE = {
  term: 'gros',
  choices: 'gros, gras, graisse, agressif, go, ros, gro',
  numberOfSuggestions: 2,
};

@Component({
  selector: 'app-root',
  imports: [I18nPluralPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly ranker = inject(TERM_RANKER);

  protected readonly term = signal(STATEMENT_EXAMPLE.term);
  protected readonly choicesText = signal(STATEMENT_EXAMPLE.choices);
  protected readonly numberOfSuggestions = signal(STATEMENT_EXAMPLE.numberOfSuggestions);
  protected readonly numberOptions = Array.from({ length: 20 }, (_, index) => index + 1);

  protected readonly searchedTerm = computed(() => this.term().trim().toLowerCase());
  private readonly choices = computed(() => parseChoices(this.choicesText()));

  protected readonly suggestions = computed(() =>
    this.ranker
      .rank(this.searchedTerm(), this.choices(), this.numberOfSuggestions())
      .map(({ value, score, lengthDelta, match }) => ({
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

  protected selectNumberOfSuggestions(value: string): void {
    this.numberOfSuggestions.set(Number(value));
  }

  protected restoreExample(): void {
    this.term.set(STATEMENT_EXAMPLE.term);
    this.choicesText.set(STATEMENT_EXAMPLE.choices);
    this.numberOfSuggestions.set(STATEMENT_EXAMPLE.numberOfSuggestions);
  }
}
