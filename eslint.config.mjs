import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const nextConfigPath = path.dirname(require.resolve('eslint-config-next/package.json'));
const eslintrcPkg = require.resolve('@eslint/eslintrc', { paths: [nextConfigPath, process.cwd()] });
const { FlatCompat } = require(eslintrcPkg);

const compat = new FlatCompat({
  baseDirectory: process.cwd(),
});

const eslintConfig = [
  {
    ignores: [
      '.next/**',
      'out/**',
      'build/**',
      'next-env.d.ts',
      'node_modules/**',
      '*.mjs',
    ],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      '@next/next/no-img-element': 'warn',
    },
  },
];

export default eslintConfig;
