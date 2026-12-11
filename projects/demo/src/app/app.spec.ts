import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('should render the page title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toBe('Suggestions de termes');
  });
});
