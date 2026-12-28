import stylistic from '@stylistic/eslint-plugin'
import sonarjs from 'eslint-plugin-sonarjs'
import tseslint from 'typescript-eslint'
import { defineQuality } from './qualityPolicy.config.mjs'
import { createAllProfileConfigs } from './profiles.config.mjs'

const sourceFiles = ['**/*.{js,jsx,mjs,ts,tsx}']
const typeScriptFiles = ['**/*.{ts,tsx}']

export function createRecommendedConfig(plugin, overrides) {
	const policy = defineQuality(overrides)
	return [...createAllProfileConfigs(plugin, policy)]
}

export function createRulesConfig(plugin, overrides) {
	const policy = defineQuality(overrides)
	const configs = createAllProfileConfigs(plugin, policy)
	const rules = {}
	const plugins = { '@stylistic': stylistic, '@typescript-eslint': tseslint.plugin, quality: plugin, sonarjs }
	for (const config of configs) {
		Object.assign(rules, config.rules ?? {})
		Object.assign(plugins, config.plugins ?? {})
	}
	return [
		{
			files: sourceFiles,
			plugins,
			rules,
		},
	]
}

export function createRecommendedTypeCheckedConfig(plugin, options = {}) {
	const { policy: overrides, projectService = true, tsconfigRootDir } = options
	const policy = defineQuality(overrides)
	return [
		...scope(tseslint.configs.recommendedTypeChecked, typeScriptFiles, { projectService, tsconfigRootDir }),
		...scope(tseslint.configs.stylisticTypeChecked, typeScriptFiles, { projectService, tsconfigRootDir }),
		...createAllProfileConfigs(plugin, policy),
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

