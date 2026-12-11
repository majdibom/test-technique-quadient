import { Component, computed, inject, signal } from '@angular/core';
import { parseChoices } from './parse-choices';
import { SuggestionList } from './suggestion-list/suggestion-list';
import { SuggestionSettings } from './suggestion-settings/suggestion-settings';
import { TERM_RANKER } from './term-ranker-token';

const STATEMENT_EXAMPLE = {
  term: 'gros',
  choices: 'gros, gras, graisse, agressif, go, ros, gro',
  numberOfSuggestions: 2,
};

@Component({
  selector: 'app-root',
  imports: [SuggestionList, SuggestionSettings],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly ranker = inject(TERM_RANKER);

  protected readonly term = signal(STATEMENT_EXAMPLE.term);
  protected readonly choicesText = signal(STATEMENT_EXAMPLE.choices);
  protected readonly numberOfSuggestions = signal(STATEMENT_EXAMPLE.numberOfSuggestions);

  protected readonly searchedTerm = computed(() => this.term().trim().toLowerCase());
  private readonly choices = computed(() => parseChoices(this.choicesText()));

  protected readonly suggestions = computed(() =>
    this.ranker.rank(this.searchedTerm(), this.choices(), this.numberOfSuggestions()),
  );

  protected restoreExample(): void {
    this.term.set(STATEMENT_EXAMPLE.term);
    this.choicesText.set(STATEMENT_EXAMPLE.choices);
    this.numberOfSuggestions.set(STATEMENT_EXAMPLE.numberOfSuggestions);
  }
}
