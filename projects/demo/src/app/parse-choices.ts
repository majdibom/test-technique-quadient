export function parseChoices(text: string): string[] {
  return text
    .split(/[\s,]+/)
    .filter((choice) => choice !== '')
    .map((choice) => choice.toLowerCase());
}
