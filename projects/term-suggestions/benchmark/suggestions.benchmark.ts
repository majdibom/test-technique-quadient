import { ClosestTermSuggester } from '../src/public-api';

const DICTIONARY_SIZE = 100_000;
const SEED = 42;
const WARM_UP_RUNS = 5;
const MEASURED_RUNS = 21;

const scenarios = [
  { term: 'gros', numberOfSuggestions: 10 },
  { term: 'gros', numberOfSuggestions: 1_000 },
  { term: 'gros', numberOfSuggestions: Infinity },
  { term: 'suggestion', numberOfSuggestions: 10 },
];

function createDictionary(size: number, seed: number): string[] {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let state = seed;
  const random = () => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0;
    return state / 2 ** 32;
  };
  return Array.from({ length: size }, () =>
    Array.from({ length: 3 + Math.floor(random() * 10) }, () =>
      alphabet.charAt(Math.floor(random() * alphabet.length)),
    ).join(''),
  );
}

function medianDuration(run: () => void): number {
  for (let index = 0; index < WARM_UP_RUNS; index++) {
    run();
  }
  const durations = Array.from({ length: MEASURED_RUNS }, () => {
    const start = performance.now();
    run();
    return performance.now() - start;
  }).sort((a, b) => a - b);
  return durations[Math.floor(MEASURED_RUNS / 2)] ?? Number.NaN;
}

function roundToTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

const dictionary = createDictionary(DICTIONARY_SIZE, SEED);
const suggester = new ClosestTermSuggester();

console.log(`${DICTIONARY_SIZE.toLocaleString('en')} synthetic words, seed ${SEED}`);
console.table(
  scenarios.map(({ term, numberOfSuggestions }) => ({
    term,
    suggestions: numberOfSuggestions,
    'median (ms)': roundToTenth(
      medianDuration(() => suggester.rank(term, dictionary, numberOfSuggestions)),
    ),
  })),
);
