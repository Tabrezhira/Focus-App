// USDS lint rules on top of the TypeScript and Expo presets.
import expoConfig from 'eslint-config-expo/flat.js';
import jsdoc from 'eslint-plugin-jsdoc';
import tseslint from 'typescript-eslint';

const tsFiles = ['**/*.ts', '**/*.tsx'];

export default tseslint.config(
  { ignores: ['node_modules/', 'android/', '.expo/', 'expo-env.d.ts', 'ui-ref/', 'design/'] },
  ...expoConfig,
  {
    // These packages export the same names twice, which the import rules misread.
    files: ['eslint.config.mjs'],
    rules: { 'import/no-named-as-default': 'off', 'import/no-named-as-default-member': 'off' },
  },
  {
    files: tsFiles,
    extends: [tseslint.configs.recommendedTypeCheckedOnly],
    languageOptions: { parserOptions: { projectService: true } },
    plugins: { jsdoc },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'jsdoc/require-jsdoc': [
        'error',
        { publicOnly: true, require: { ArrowFunctionExpression: true, FunctionDeclaration: true } },
      ],
    },
  },
);
