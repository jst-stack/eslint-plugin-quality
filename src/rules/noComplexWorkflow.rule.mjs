const TEST_CALLEES = new Set(['afterAll', 'afterEach', 'beforeAll', 'beforeEach', 'describe', 'it', 'suite', 'test'])

export const noComplexWorkflow = {
	meta: {
		docs: {
			description: 'Keep orchestration workflows small and single-purpose.',
			recommended: true,
			url: 'https://github.com/jst-stack/eslint-plugin-quality/blob/main/docs/rules/no-complex-workflow.md',
		},
		messages: { workflow: 'Split this workflow: it mixes more than {{max}} awaited steps or branches.' },
		schema: [{ additionalProperties: false, properties: { maxSteps: { minimum: 1, type: 'integer' } }, type: 'object' }],
		type: 'suggestion',
	},
	create(context) {
		const maxSteps = context.options[0]?.maxSteps ?? 5
		return {
			FunctionDeclaration: node => validate(context, node, maxSteps),
			FunctionExpression: node => validate(context, node, maxSteps),
			ArrowFunctionExpression: node => validate(context, node, maxSteps),
		}
	},
}

function validate(context, node, maxSteps) {
	if (node.async !== true || isTestCallback(node)) {
		return
	}
	if (countSteps(node.body) > maxSteps) {
		context.report({ data: { max: String(maxSteps) }, messageId: 'workflow', node })
	}
}

function isTestCallback(node) {
	const parent = node.parent
	if (!parent || parent.type !== 'CallExpression') {
		return false
	}
	const callee = parent.callee
	const name = callee.type === 'Identifier' ? callee.name : callee.type === 'MemberExpression' && callee.property.type === 'Identifier' ? callee.property.name : undefined
	return TEST_CALLEES.has(name)
}

function countSteps(node) {
	let steps = 0
	for (const child of childNodes(node)) {
		if (child.type === 'AwaitExpression' || child.type === 'IfStatement' || child.type === 'SwitchStatement') {
			steps += 1
		}
		if (isFunction(child)) {
			continue
		}
		steps += countSteps(child)
	}
	return steps
}

function isFunction(node) {
	return node.type === 'ArrowFunctionExpression' || node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression'
}

function childNodes(node) {
	const children = []
	for (const [key, value] of Object.entries(node)) {
		if (key === 'parent') {
			continue
		}
		children.push(...valuesOf(value))
	}
	return children
}

function valuesOf(value) {
	const candidates = Array.isArray(value) ? value : [value]
	return candidates.filter(item => item && typeof item.type === 'string')
}
