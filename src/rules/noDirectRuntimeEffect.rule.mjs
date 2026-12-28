const RUNTIME_GLOBALS = new Set(['document', 'localStorage', 'matchMedia', 'navigator', 'sessionStorage', 'window'])
const ALLOWED_FILES = /\.(?:adapter|composition|gateway|persister|repository)\.(?:[jt]sx?)$/u

export const noDirectRuntimeEffect = {
	meta: {
		docs: {
			description: 'Keep direct browser runtime access out of components and models.',
			recommended: true,
			url: 'https://github.com/jst-stack/eslint-plugin-quality/blob/main/docs/rules/no-direct-runtime-effect.md',
		},
		messages: {
			runtime: 'Access browser globals through an adapter or composition-root boundary, not directly.',
		},
		schema: [],
		type: 'problem',
	},
	create(context) {
		const filename = context.filename ?? ''
		if (ALLOWED_FILES.test(filename) || filename.includes('/scripts/') || filename.includes('/e2e/')) {
			return {}
		}
		return {
			MemberExpression: node => validate(context, node),
		}
	},
}

function validate(context, node) {
	if (node.object.type !== 'Identifier' || !RUNTIME_GLOBALS.has(node.object.name)) {
		return
	}
	if (node.parent.type === 'AssignmentExpression' && node.parent.left === node) {
		context.report({ messageId: 'runtime', node })
		return
	}
	if (node.parent.type === 'CallExpression' && node.parent.callee === node) {
		return
	}
	const call = findCall(node)
	if (call) {
		context.report({ messageId: 'runtime', node: call })
	}
}

function findCall(node) {
	let current = node
	while (current.parent && current.parent.type === 'MemberExpression') {
		current = current.parent
	}
	return current.parent?.type === 'CallExpression' ? current.parent : undefined
}

