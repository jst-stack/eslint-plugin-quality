const GLOBAL_SIDE_EFFECTS = new Set(['clearInterval', 'clearTimeout', 'fetch', 'queueMicrotask', 'setImmediate', 'setInterval', 'setTimeout'])
const GLOBAL_OBJECTS = new Set(['document', 'globalThis', 'history', 'location', 'localStorage', 'navigator', 'sessionStorage', 'window'])

export const noModuleSideEffect = {
	meta: {
		docs: {
			description: 'Keep module scope free of implicit side effects.',
			recommended: true,
			url: 'https://github.com/jst-stack/eslint-plugin-quality/blob/main/docs/rules/no-module-side-effect.md',
		},
		messages: {
			sideEffect: 'Move this module-scope side effect into an explicit effect, adapter, or composition root.',
		},
		schema: [],
		type: 'problem',
	},
	create(context) {
		return {
			Program: node => validate(context, node),
		}
	},
}

function validate(context, node) {
	for (const statement of node.body) {
		for (const expression of bareExpressions(statement)) {
			if (touchesGlobal(expression)) {
				context.report({ messageId: 'sideEffect', node: expression })
			}
		}
		for (const expression of impureInitializers(statement)) {
			context.report({ messageId: 'sideEffect', node: expression })
		}
	}
}

function bareExpressions(statement) {
	if (statement.type === 'ExpressionStatement' && statement.expression.type === 'CallExpression') {
		return [statement.expression]
	}
	return []
}

function impureInitializers(statement) {
	if (statement.type !== 'VariableDeclaration') {
		return []
	}
	return statement.declarations
		.map(declaration => declaration.init)
		.filter(init => init && init.type === 'CallExpression' && touchesGlobal(init))
}

function touchesGlobal(expression) {
	const callee = expression.callee
	if (callee.type === 'Identifier') {
		return GLOBAL_SIDE_EFFECTS.has(callee.name)
	}
	if (callee.type === 'MemberExpression' && callee.object.type === 'Identifier') {
		return GLOBAL_OBJECTS.has(callee.object.name)
	}
	return false
}
