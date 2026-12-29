const UNSAFE = new Set(['dangerouslySetInnerHTML', 'innerHTML', 'outerHTML', 'insertAdjacentHTML', 'document.write'])

export const noDangerousHtml = {
	meta: {
		docs: {
			description: 'Reject raw HTML injection and unparsed dynamic markup.',
			recommended: true,
			url: 'https://github.com/jst-stack/eslint-plugin-quality/blob/main/docs/rules/no-dangerous-html.md',
		},
		messages: { unsafe: 'Render structured content instead of raw HTML; sanitize at the adapter if untrusted markup is unavoidable.' },
		schema: [],
		type: 'problem',
	},
	create(context) {
		return {
			JSXAttribute: node => validateAttribute(context, node),
			MemberExpression: node => validateMember(context, node),
		}
	},
}

function validateAttribute(context, node) {
	if (node.name.type === 'JSXIdentifier' && UNSAFE.has(node.name.name)) {
		context.report({ messageId: 'unsafe', node })
	}
}

function validateMember(context, node) {
	if (node.property.type === 'Identifier' && UNSAFE.has(node.property.name) && node.parent.type === 'AssignmentExpression') {
		context.report({ messageId: 'unsafe', node })
	}
}

