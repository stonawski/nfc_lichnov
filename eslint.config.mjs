import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import prettier from 'eslint-config-prettier/flat'

// CLAUDE.md: never select players.birth_date or any source_payload in frontend code.
const forbiddenColumns = /\b(birth_date|source_payload)\b/
const forbiddenColumnsMessage =
  'Do not read players.birth_date or source_payload in frontend code (see CLAUDE.md).'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': [
        'error',
        { selector: `Literal[value=${forbiddenColumns}]`, message: forbiddenColumnsMessage },
        {
          selector: `TemplateElement[value.raw=${forbiddenColumns}]`,
          message: forbiddenColumnsMessage,
        },
      ],
    },
  },
  // supabase/ holds Deno Edge Functions and migrations, outside the Next.js toolchain.
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'supabase/**']),
])

export default eslintConfig
