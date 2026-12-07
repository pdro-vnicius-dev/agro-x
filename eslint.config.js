// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const globals = require('globals');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // The test files run under Jest, so its globals (describe, it, expect, ...) are defined.
    files: ['__tests__/**/*.js'],
    languageOptions: {
      globals: { ...globals.jest },
    },
  },
]);
