import { I18nPluralPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { TERM_RANKER } from './term-ranker-token';

@Component({
  selector: 'app-root',
  imports: [I18nPluralPipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly ranker = inject(TERM_RANKER);

  protected readonly choices = ['gros', 'gras', 'graisse', 'agressif', 'go', 'ros', 'gro'];
  protected readonly numberOfSuggestions = 2;
  protected readonly term = signal('gros');

  protected readonly searchedTerm = computed(() => this.term().trim().toLowerCase());

  protected readonly suggestions = computed(() =>
    this.ranker
      .rank(this.searchedTerm(), this.choices, this.numberOfSuggestions)
      .map(({ value, score, match }) => ({
        value,
        score,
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
}
