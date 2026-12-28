const STORE_HOOKS = /^(?:use|create)(?:[A-Z]\w*)?Store$/u

export const noSharedStateMutation = {
	meta: {
		docs: {
			description: 'Reject direct mutation of shared store state.',
			recommended: true,
			url: 'https://github.com/jst-stack/eslint-plugin-quality/blob/main/docs/rules/no-shared-state-mutation.md',
		},
		messages: {
			mutation: 'Never mutate shared state in place; return a new value from the store action.',
		},
		schema: [],
		type: 'problem',
	},
	create(context) {
		const shared = new Set()
		return {
			AssignmentExpression: node => validateAssignment(context, node, shared),
			VariableDeclarator: node => recordShared(node, shared),
		}
	},
}

function recordShared(node, shared) {
	if (node.id.type !== 'Identifier' || !node.init || node.init.type !== 'CallExpression') {
		return
	}
	const callee = node.init.callee
	if (callee.type === 'Identifier' && STORE_HOOKS.test(callee.name)) {
		shared.add(node.id.name)
	}
}

function validateAssignment(context, node, shared) {
	const target = node.left
	if (target.type !== 'MemberExpression' || target.object.type !== 'Identifier' || !shared.has(target.object.name)) {
		return
	}
	context.report({ messageId: 'mutation', node })
}

