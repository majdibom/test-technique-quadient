// @ts-check
const { defineConfig } = require('eslint/config');
const rootConfig = require('../../eslint.config.js');

module.exports = defineConfig([
  ...rootConfig,
  {
    files: ['**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@angular/*', 'rxjs', 'rxjs/*'],
              message: 'The library is framework-free: no Angular or RxJS imports.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/benchmark/**/*.ts'],
    rules: {
      'no-console': 'off',
    },
  },
]);
