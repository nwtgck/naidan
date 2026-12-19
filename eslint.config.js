import vueParser from 'vue-eslint-parser';
import testResourceManagement from './eslint-local-rules/test-resource-management.js';
import noTestSupportImports from './eslint-local-rules/no-test-support-imports.js';
import requireDtozod from './eslint-local-rules/require-dtozod.js';
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';
import ensureReadyStateAwareAppBootstrap from './eslint-local-rules/ensure-ready-state-aware-app-bootstrap.js';
import ensureVueErrorHandler from './eslint-local-rules/ensure-vue-error-handler.js';
import forceSwitchForUnion from './eslint-local-rules/force-switch-for-union.js';
import preferMultilineTemplateLiterals from './eslint-local-rules/prefer-multiline-template-literals.js';
import objectLayout from './eslint-local-rules/object-layout.js';
import functionSpacing from './eslint-local-rules/function-spacing.js';
import requireTestOnlyForComposableReturn from './eslint-local-rules/require-test-only-for-composable-return.js';
import requireTestOnlyForModuleExport from './eslint-local-rules/require-test-only-for-module-export.js';
import requireTestOnlyForDefineExpose from './eslint-local-rules/require-test-only-for-define-expose.js';
import requireTestOnlyGuard from './eslint-local-rules/require-test-only-guard.js';
import noTestOnlyAccessInProduction from './eslint-local-rules/no-test-only-access-in-production.js';
import requireIconSuffix from './eslint-local-rules/require-icon-suffix.js';
import requireWorkerClientFacade from './eslint-local-rules/require-worker-client-facade.js';
import validateWorkerApi from './eslint-local-rules/validate-worker-api.js';
import noUncheckedWorkerTransport from './eslint-local-rules/no-unchecked-worker-transport.js';
import requireNamedArgs from './eslint-local-rules/require-named-args.js';
import requirePromiseAllKeyed from './eslint-local-rules/require-promise-all-keyed.js';
import requireStaticStringAccess from './eslint-local-rules/require-static-string-access.js';
import noRawVHtml from './eslint-local-rules/no-raw-v-html.js';
import noAllowedHtmlCast from './eslint-local-rules/no-allowed-html-cast.js';
import noNaidanIdCast from './eslint-local-rules/no-naidan-id-cast.js';
import noInvalidAllowedHtmlTemplate from './eslint-local-rules/no-invalid-allowed-html-template.js';
import noRawDompurify from './eslint-local-rules/no-raw-dompurify.js';
import noXssProneBrowserApis from './eslint-local-rules/no-xss-prone-browser-apis.js';
import preferRootAliasImports from './eslint-local-rules/prefer-root-alias-imports.js';
import enforceDependencyDirections from './eslint-local-rules/enforce-dependency-directions.js';
import testStructureSpacing from './eslint-local-rules/test-structure-spacing.js';
import docsNoBrowserPersistence from './eslint-local-rules/docs-no-browser-persistence.js';
import cssLayout from './eslint-local-rules/css-layout.js';
import statementLayout from './eslint-local-rules/statement-layout.js';
import externalCommandPolicy from './eslint-local-rules/external-command-policy.js';
import nodeEnvPolicy from './eslint-local-rules/node-env-policy.js';
import requireNativeConfigImports from './eslint-local-rules/require-native-config-imports.js';
import { tsImport } from 'tsx/esm/api';

const { synchronizeStringCatalogs } = await tsImport('./build/boundary-strings/generate-catalogs.ts', import.meta.url);
synchronizeStringCatalogs({ root: import.meta.dirname, mode: 'write' });

// TODO: Re-enable this full ESLint configuration once underlying issues are resolved or project stability allows for stricter enforcement.
// export default tseslint.config(
//   {
//     ignores: ['dist/**', 'node_modules/**', 'public/**'],
//   },
//   eslint.configs.recommended,
//   ...tseslint.configs.recommended,
//   ...pluginVue.configs['flat/essential'],
//   {
//     files: ['**/*.ts', '**/*.vue'],
//     languageOptions: {
//       parserOptions: {
//         parser: tseslint.parser,
//         extraFileExtensions: ['.vue'],
//         sourceType: 'module',
//       },
//       globals: {
//         ...globals.browser,
//         ...globals.node,
//       },
//     },
//     rules: {
//       '@typescript-eslint/no-explicit-any': 'error',
//       '@typescript-eslint/no-unused-vars': ['error', { 
//         argsIgnorePattern: '^_',
//         varsIgnorePattern: '^_',
//         caughtErrorsIgnorePattern: '^_',
//       }],
//       '@typescript-eslint/consistent-type-imports': 'error',
//       'vue/multi-word-component-names': 'off', // Relax for page components
//       'quotes': 'off',
//       'comma-dangle': ['warn', 'always-multiline'],
//       'max-len': 'off',
//       'vue/html-indent': ['warn', 2],
//       'indent': ['warn', 2],
//       // Prevents components (like icons) from disappearing silently due to missing imports.
//       // Without this, build succeeds but the component fails to render at runtime.
//       'vue/no-undef-components': ['error', {
//         'ignorePatterns': ['router-link', 'router-view'],
//       }],
//     },
//   },
//   ensureReadyStateAwareAppBootstrap,
//   ensureVueErrorHandler,
//   {
//     files: ['**/*.test.ts'],
//     languageOptions: {
//       globals: {
//         ...globals.vitest,
//       }
//     },
//     rules: {
//       '@typescript-eslint/no-explicit-any': 'warn',
//     }
//   }
// );

const mainConfig = tseslint.config(
  {
    // Preserve upstream structure; Naidan-owned fix integration code and tests remain linted.
    // Temporary test support is excluded from tsconfig.app.json and uses isolated lint configurations.
    // Generated, vendored and deliberate negative fixtures are not owned lint targets.
    ignores: ['dist/**', 'docs/dist/**', 'docs/.cache/**', 'node_modules/**', 'public/**', 'naidan-server/**', 'eslint-local-rules/fixtures/**', 'src/test-tmp/**', 'src/strings/catalogs/**', 'build/transformers-js-fixes/upstream/**'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.vue'],
    languageOptions: {
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
        sourceType: 'module',
        project: ['./tsconfig.app.json', './tsconfig.node.json', './pwa/tsconfig.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        __BUILD_MODE_IS_STANDALONE__: 'readonly',
        __BUILD_MODE_IS_HOSTED__: 'readonly',
        __BUILD_MODE_IS_TEST__: 'readonly',
        __APP_VERSION__: 'readonly',
        __APP_SOURCE__: 'readonly',
        __PWA_BUILD_ID__: 'readonly',
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/restrict-template-expressions': ['error', {
        allowNever: true,
        allowAny: false,
        allowBoolean: true,
        allowNullish: true,
        allowNumber: true,
        allowRegExp: false,
      }],
      // ESLint 10 adds stricter recommended rules. Keep this major-version
      // migration focused on tooling compatibility; tighten these separately.
      'no-useless-assignment': 'off',
      'preserve-caught-error': 'off',
      // '@typescript-eslint/no-unused-vars': ['error', { 
      //   argsIgnorePattern: '^_',
      //   varsIgnorePattern: '^_',
      //   caughtErrorsIgnorePattern: '^_',
      // }],
      // '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/consistent-type-imports': 'off',
      'vue/multi-word-component-names': 'off', // Relax for page components
      'quotes': 'off',
      // 'comma-dangle': ['warn', 'always-multiline'],
      'comma-dangle': 'off',
      'max-len': 'off',
      'vue/html-indent': ['warn', 2],
      'indent': ['warn', 2],
      'brace-style': ['warn', '1tbs', { allowSingleLine: false }],
      'no-trailing-spaces': 'error',
      // Prevents components (like icons) from disappearing silently due to missing imports.
      // Without this, build succeeds but the component fails to render at runtime.
      'vue/no-undef-components': ['error', {
        'ignorePatterns': ['router-link', 'router-view'],
      }],
      'vue/define-props-declaration': ['error', 'type-based'],
      'vue/define-emits-declaration': ['error', 'type-based'],
      'vue/component-api-style': ['error', ['script-setup']],
      'vue/block-lang': ['error', { script: { lang: 'ts' } }],
      'no-restricted-imports': ['error', {
        paths: [
          {
            name: '@huggingface/transformers',
            message: 'Do not import @huggingface/transformers directly from main-thread code. Use the Transformers.js worker client facade to keep the UI responsive and preserve standalone tree shaking.'
          },
          {
            name: '@/features/transformers-js/worker/entry',
            message: 'Do not import the worker entry directly. Use the Transformers.js worker client facade instead.'
          },
          {
            name: 'highlight.js',
            message: 'Do not import highlight.js in main-thread code. Use the highlight worker client and keep highlight.js bundled only in the worker path.'
          },
          {
            name: '@/features/highlight/worker/core',
            message: 'Do not import worker-only highlight helpers from main-thread code. Use the highlight worker client or plain HTML escaping.'
          },
        ]
      }]
    },
  },
  ensureReadyStateAwareAppBootstrap,
  ensureVueErrorHandler,
  forceSwitchForUnion,
  preferMultilineTemplateLiterals,
  objectLayout,
  functionSpacing,
  requireTestOnlyForComposableReturn,
  requireTestOnlyForModuleExport,
  requireTestOnlyForDefineExpose,
  requireTestOnlyGuard,
  noTestOnlyAccessInProduction,
  requireIconSuffix,
  requireWorkerClientFacade,
  validateWorkerApi,
  noUncheckedWorkerTransport,
  requireNamedArgs,
  requirePromiseAllKeyed,
  requireStaticStringAccess,
  noRawVHtml,
  noAllowedHtmlCast,
  noNaidanIdCast,
  noInvalidAllowedHtmlTemplate,
  noRawDompurify,
  noXssProneBrowserApis,
  preferRootAliasImports,
  enforceDependencyDirections,
  testStructureSpacing,
  requireDtozod,
  {
    files: ['**/*.test.ts'],
    languageOptions: {
      globals: {
        ...globals.vitest,
      }
    },
    rules: {
      // '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-explicit-any': 'off',
      'local-rules-switch/force-switch-for-union': 'off',
    }
  }
);

// These owned files have always been excluded from the type-aware rules. Keep
// that behavior, but check their test/runtime boundaries in the SAME invocation.
// Do not chain a second command: npm run lint -- <options> must still reach ESLint.
const boundaryOnlyPaths = ['scripts/**', 'eslint-local-rules/*.test.ts'];
const boundaryOnlyFiles = ['scripts/**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs,vue}', 'eslint-local-rules/*.test.ts'];
const plugins = Object.assign({}, ...mainConfig.map(config => config.plugins));

export default [
  ...mainConfig.map(config => {
    if (Object.keys(config).every(key => key === 'name' || key === 'ignores')) {
      return config;
    }
    // CSS uses the dedicated PostCSS adapter instead of JavaScript rules.
    return { ...config, ignores: [...(config.ignores ?? []), ...boundaryOnlyPaths, '**/*.css'] };
  }),
  {
    name: 'naidan/owned-boundaries-without-typechecking',
    files: boundaryOnlyFiles,
    // Register names used by existing inline directives without enabling their
    // unrelated rules or reporting those intentionally inactive directives.
    plugins,
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    languageOptions: {
      parser: tseslint.parser,
      sourceType: 'module',
      ecmaVersion: 'latest',
      parserOptions: { project: false },
    },
  },
  {
    files: ['scripts/**/*.vue'],
    languageOptions: { parser: vueParser, parserOptions: { parser: tseslint.parser, project: false } },
  },
  {
    name: 'naidan/string-catalog-typechecking',
    files: ['src/strings/catalogs/**/*.{ts,tsx,vue}', 'src/strings/messages/**/*.{ts,tsx,vue}'],
    languageOptions: { parserOptions: { project: ['./tsconfig.strings.json'] } },
  },
  {
    name: 'naidan/docs-typechecking',
    files: ['docs/**/*.{ts,tsx,vue}', 'build/docs-dev-bridge.ts'],
    languageOptions: { parserOptions: { project: ['./docs/tsconfig.json'] } },
  },
  docsNoBrowserPersistence,
  {
    ...requireNamedArgs,
    name: 'naidan/docs-named-arguments',
    files: ['docs/**/*.ts', 'docs/**/*.tsx', 'docs/**/*.vue', 'build/docs-dev-bridge.ts'],
    ignores: ['docs/**/*.test.ts', 'docs/**/*.spec.ts'],
  },
  testResourceManagement,
  noTestSupportImports,
  externalCommandPolicy,
  nodeEnvPolicy,
  requireNativeConfigImports,
  {
    name: 'naidan/node-env-registry-layout',
    files: ['build/node-env.ts'],
    // This declarative registry is deliberately one lazy reader per line.
    rules: { 'local-rules-function-spacing/function-spacing': 'off' },
  },
  statementLayout,
  ...cssLayout,
];
