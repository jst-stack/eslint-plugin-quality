import packageMetadata from '../package.json' with { type: 'json' }
import { createProfileConfigs, PROFILE_NAMES } from './configs/profiles.config.mjs'
import { createRecommendedConfig, createRecommendedTypeCheckedConfig, createRulesConfig } from './configs/recommended.config.mjs'
import { defaultQualityPolicy, defineQuality } from './configs/qualityPolicy.config.mjs'
import { modalDialog } from './rules/modalDialog.rule.mjs'
import { noAsyncComponent } from './rules/noAsyncComponent.rule.mjs'
import { noAsyncEffectRace } from './rules/noAsyncEffectRace.rule.mjs'
import { noComplexWorkflow } from './rules/noComplexWorkflow.rule.mjs'
import { noDangerousHtml } from './rules/noDangerousHtml.rule.mjs'
import { noDirectRuntimeEffect } from './rules/noDirectRuntimeEffect.rule.mjs'
import { noFlagPropCombinations } from './rules/noFlagPropCombinations.rule.mjs'
import { noHeavyRenderWork } from './rules/noHeavyRenderWork.rule.mjs'
import { noModuleSideEffect } from './rules/noModuleSideEffect.rule.mjs'
import { noSharedStateMutation } from './rules/noSharedStateMutation.rule.mjs'
import { noUnexplainedDisable } from './rules/noUnexplainedDisable.rule.mjs'

const plugin = {
	meta: { name: packageMetadata.name, version: packageMetadata.version },
	rules: {
		'modal-dialog': modalDialog,
		'no-async-component': noAsyncComponent,
		'no-async-effect-race': noAsyncEffectRace,
		'no-complex-workflow': noComplexWorkflow,
		'no-dangerous-html': noDangerousHtml,
		'no-direct-runtime-effect': noDirectRuntimeEffect,
		'no-flag-prop-combinations': noFlagPropCombinations,
		'no-heavy-render-work': noHeavyRenderWork,
		'no-module-side-effect': noModuleSideEffect,
		'no-shared-state-mutation': noSharedStateMutation,
		'no-unexplained-disable': noUnexplainedDisable,
	},
}

plugin.configs = {
	...Object.fromEntries(PROFILE_NAMES.map(name => [name, options => createProfileConfigs(plugin, options)[name]])),
	recommended: createRecommendedConfig(plugin),
	recommendedTypeChecked: options => createRecommendedTypeCheckedConfig(plugin, options),
}
plugin.createConfig = overrides => createRecommendedConfig(plugin, overrides)
plugin.createRulesConfig = overrides => createRulesConfig(plugin, overrides)
plugin.defaultPolicy = defaultQualityPolicy

export { defineQuality }
export default plugin

