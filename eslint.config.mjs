import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import playwrightPlugin from 'eslint-plugin-playwright';
import prettierConfig from 'eslint-config-prettier';

export default [
  {
    files: ['**/*.ts'],
    ignores: ['node_modules/**', 'dist/**', 'playwright-report/**', 'test-results/**'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: './tsconfig.json',
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      playwright: playwrightPlugin,
    },
    rules: {
      // TypeScript basics
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],

      // Playwright-specific rules
      'playwright/no-focused-test': 'error',       // blocks test.only from being committed
      'playwright/no-skipped-test': 'warn',        // warns on test.skip
      'playwright/no-wait-for-timeout': 'warn',    // prefer waitFor* helpers over raw timeouts
      'playwright/valid-expect': 'error',          // catches typos in expect matchers
    },
  },
  // Disable formatting rules — Prettier owns those
  prettierConfig,
];
