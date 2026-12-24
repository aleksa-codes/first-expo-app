// https://docs.expo.dev/guides/using-eslint/
const js = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettier = require('eslint-config-prettier/flat');
const betterTailwindcss = require('eslint-plugin-better-tailwindcss');
const tseslint = require('typescript-eslint');

module.exports = defineConfig([
  ...expoConfig,
  ...tseslint.configs.recommended.map((config) => ({
    ...config,
    files: config.files ?? ['**/*.{ts,tsx}'],
  })),
  {
    files: ['**/*.{js,jsx,mjs,cjs}'],
    ...js.configs.recommended,
  },
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    plugins: { 'better-tailwindcss': betterTailwindcss },
    settings: {
      'better-tailwindcss': {
        entryPoint: 'global.css',
        rootFontSize: 16,
      },
    },
    rules: {
      'better-tailwindcss/enforce-canonical-classes': 'error',
      'better-tailwindcss/no-deprecated-classes': 'error',
      'better-tailwindcss/no-conflicting-classes': 'error',
    },
  },
  {
    ignores: ['dist/*', '.expo/**'],
  },
  prettier,
]);
