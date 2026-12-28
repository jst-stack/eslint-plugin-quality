import js from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import reactHooks from 'eslint-plugin-react-hooks'
import sonarjs from 'eslint-plugin-sonarjs'
import tseslint from 'typescript-eslint'
import { defineQuality } from './qualityPolicy.config.mjs'

const sourceFiles = ['**/*.{js,jsx,mjs,ts,tsx}']
const typeScriptFiles = ['**/*.{ts,tsx}']
const reactFiles = ['**/*.{jsx,tsx}']

export const PROFILE_NAMES = ['core', 'react', 'runtime', 'architecture', 'security', 'accessibility']

export function createProfileConfigs(plugin, overrides) {
	const policy = defineQuality(overrides)
	return {
		accessibility: accessibilityProfile(plugin),
		architecture: architectureProfile(plugin),
		core: coreProfile(plugin, policy),
		react: reactProfile(plugin, policy),
		runtime: runtimeProfile(plugin),
		security: securityProfile(plugin),
	}
}

export function createAllProfileConfigs(plugin, overrides) {
	return PROFILE_NAMES.flatMap(name => createProfileConfigs(plugin, overrides)[name])
}

function coreProfile(plugin, policy) {
	return [
		{ ...js.configs.recommended, files: sourceFiles },
		...scope(tseslint.configs.recommended, typeScriptFiles),
		...scope(tseslint.configs.stylistic, typeScriptFiles),
		{
			files: sourceFiles,
			plugins: { '@stylistic': stylistic, quality: plugin, sonarjs },
			rules: {
				'@stylistic/max-len': ['error', { code: policy.limits.maxLineLength, ignoreRegExpLiterals: true, ignoreUrls: true, tabWidth: 4 }],
				'@stylistic/max-statements-per-line': ['error', { max: 1 }],
				complexity: ['error', policy.limits.complexity],
				curly: ['error', 'all'],
				'max-depth': ['error', policy.limits.maxDepth],
				'max-lines': ['error', { max: policy.limits.maxLines, skipBlankLines: true, skipComments: true }],
				'max-lines-per-function': ['error', { max: policy.limits.maxLinesPerFunction, skipBlankLines: true, skipComments: true }],
				'max-nested-callbacks': ['error', policy.limits.maxNestedCallbacks],
				'max-params': ['error', policy.limits.maxParams],
				'max-statements': ['error', policy.limits.maxStatements],
				'no-nested-ternary': 'error',
				'no-param-reassign': ['error', { props: true }],
				'quality/no-unexplained-disable': ['error', policy.suppressions],
				'sonarjs/cognitive-complexity': ['error', policy.limits.cognitiveComplexity],
				'sonarjs/expression-complexity': ['error', { max: policy.limits.maxExpressionComplexity }],
				'sonarjs/no-all-duplicated-branches': 'error',
				'sonarjs/no-duplicated-branches': 'error',
				'sonarjs/no-identical-expressions': 'error',
				'sonarjs/no-identical-functions': 'error',
				'sonarjs/no-nested-assignment': 'error',
			},
		},
	]
}

function reactProfile(plugin, policy) {
	return [
		...scope([reactHooks.configs.flat.recommended], reactFiles),
		{
			files: sourceFiles,
			plugins: { quality: plugin },
			rules: {
				'quality/no-async-component': 'error',
				'quality/no-async-effect-race': 'error',
				'quality/no-flag-prop-combinations': ['error', { names: policy.react.booleanVariantNames }],
				'quality/no-heavy-render-work': ['error', { methods: policy.react.calculationMethods }],
				'quality/no-shared-state-mutation': 'error',
			},
		},
	]
}

function runtimeProfile(plugin) {
	return [
		{
			files: sourceFiles,
			plugins: { quality: plugin },
			rules: {
				'quality/no-direct-runtime-effect': 'error',
				'quality/no-module-side-effect': 'error',
			},
		},
	]
}

function architectureProfile(plugin) {
	return [
		{
			files: sourceFiles,
			plugins: { quality: plugin },
			rules: { 'quality/no-complex-workflow': 'error' },
		},
	]
}

function securityProfile(plugin) {
	return [
		{
			files: sourceFiles,
			plugins: { quality: plugin },
			rules: { 'quality/no-dangerous-html': 'error' },
		},
	]
}

function accessibilityProfile(plugin) {
	return [
		{
			files: sourceFiles,
			plugins: { quality: plugin },
			rules: { 'quality/modal-dialog': 'error' },
		},
	]
}

function scope(configs, files, parserOptions) {
	return configs.map(config => parserOptions
		? {
				...config,
				files,
				languageOptions: { ...config.languageOptions, parserOptions: { ...config.languageOptions?.parserOptions, ...parserOptions } },
			}
		: { ...config, files })
}

