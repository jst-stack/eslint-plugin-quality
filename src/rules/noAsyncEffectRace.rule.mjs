const EFFECT_HOOKS = new Set(['useEffect', 'useLayoutEffect'])
const CANCEL = /(?:AbortController|abort|cancel|ignore|isActive|cleanup|return\s*\(\s*\)\s*=>|return\s*\(\)\s*=>)/u

export const noAsyncEffectRace = {
	meta: {
		docs: {
			description: 'Require cancellation or an active guard for asynchronous effect work.',
			recommended: true,
			url: 'https://github.com/jst-stack/eslint-plugin-quality/blob/main/docs/rules/no-async-effect-race.md',
		},
		messages: {
			race: 'Guard asynchronous effect work with an AbortController, an isActive flag, or a cleanup that ignores stale results.',
		},
		schema: [],
		type: 'problem',
	},
	create(context) {
		return {
			CallExpression: node => validate(context, node),
		}
	},
}

function validate(context, node) {
	if (node.callee.type !== 'Identifier' || !EFFECT_HOOKS.has(node.callee.name)) {
		return
	}
	const callback = node.arguments[0]
	if (!callback || !(callback.type === 'ArrowFunctionExpression' || callback.type === 'FunctionExpression') || !callback.async) {
		return
	}
	const body = context.sourceCode.getText(callback.body)
	if (CANCEL.test(body)) {
		return
	}
	context.report({ messageId: 'race', node: callback })
}

