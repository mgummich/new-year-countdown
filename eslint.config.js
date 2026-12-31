import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  { rules: { eqeqeq: 'error', 'prefer-const': 'error', 'no-var': 'error' } },
  { files: ['public/js/**'], languageOptions: { globals: globals.browser } },
  { files: ['public/sw.js'], languageOptions: { sourceType: 'script', globals: globals.serviceworker } },
  { files: ['tests/**', '*.config.js'], languageOptions: { globals: globals.node } },
];
