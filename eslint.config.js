import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['dist', '.wrangler', '.agents', '.claude', 'worker-configuration.d.ts']),
  js.configs.recommended,
  tseslint.configs.recommended,
  { files: ['src/client/**/*.{ts,tsx}'], ...reactHooks.configs.flat.recommended },
  {
    files: ['src/games/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['**/room/**', '**/client/**'], message: 'Game rules stay independent.' },
          ],
        },
      ],
    },
  },
  {
    files: ['src/room/**/*.ts', 'src/shared/**/*.ts'],
    ignores: ['**/*.test.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '**/games/secret-missions',
                '**/games/secret-missions/**',
                '**/games/out-of-place',
                '**/games/out-of-place/**',
              ],
              message: 'The shell knows games only through the registry in games/index.ts.',
            },
          ],
        },
      ],
    },
  },
  prettier,
);
