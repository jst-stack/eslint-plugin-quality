const DIALOG_COMPONENT = /(?:Modal|Dialog|Drawer|Sheet)$/u
const CLOSE_CALL = /(?:^|\W)(?:onClose|close|dismiss|hide|setOpen|setVisible|onDismiss)(?:\W|$)/u
const FOCUS_HELPER = /(?:focusTrap|trapFocus|useFocusTrap|FocusTrap|autoFocus|focusRef|restoreFocus|initialFocus)/u
const ESCAPE_HANDLER = /onKeyDown|onKeyUp|onEscapeKeyDown/u

export const modalDialog = {
	meta: {
		docs: {
			description: 'Require verifiable primitives for every custom dialog surface.',
			recommended: true,
			url: 'https://github.com/jst-stack/eslint-plugin-quality/blob/main/docs/rules/modal-dialog.md',
		},
		messages: {
			accessibleName: 'Give the dialog surface an accessible name with aria-label or aria-labelledby.',
			escapeClose: 'Bind the Escape handler to the dialog close path; a handler name alone does not close the dialog.',
			focusRestore: 'Declare a focus trap and focus restore helper for the dialog surface.',
			nativeDialog: 'Render a native <dialog> element or use a declared dialog helper instead of a plain div.',
		},
		schema: [],
		type: 'problem',
	},
	create(context) {
		return {
			ArrowFunctionExpression: node => validateComponent(context, node),
			FunctionDeclaration: node => validateComponent(context, node),
			FunctionExpression: node => validateComponent(context, node),
			JSXOpeningElement: node => validateElement(context, node),
		}
	},
}

function validateComponent(context, node) {
	const name = componentName(node)
	if (!name || !DIALOG_COMPONENT.test(name)) {
		return
	}
	const root = returnedElement(node.body)
	if (!root) {
		return
	}
	if (root.name.type === 'JSXIdentifier' && root.name.name === 'dialog') {
		return
	}
	const attributes = jsxAttributes(root)
	if (!hasAccessibleName(attributes)) {
		context.report({ messageId: 'accessibleName', node: root })
	}
	if (!hasEscapeClose(context, attributes)) {
		context.report({ messageId: 'escapeClose', node: root })
	}
	if (!hasFocusPrimitive(context, attributes, root)) {
		context.report({ messageId: 'focusRestore', node: root })
	}
}

function validateElement(context, node) {
	if (node.name.type !== 'JSXIdentifier') {
		return
	}
	const attributes = jsxAttributes(node)
	const role = attributes.get('role')?.value?.value
	if (role !== 'dialog' && role !== 'alertdialog') {
		return
	}
	if (!hasAccessibleName(attributes)) {
		context.report({ messageId: 'accessibleName', node })
	}
	if (!hasEscapeClose(context, attributes)) {
		context.report({ messageId: 'escapeClose', node })
	}
	if (!hasFocusPrimitive(context, attributes, node)) {
		context.report({ messageId: 'focusRestore', node })
	}
}

function componentName(node) {
	if (node.id?.type === 'Identifier') {
		return node.id.name
	}
	const parent = node.parent
	if (parent?.type === 'VariableDeclarator' && parent.id.type === 'Identifier') {
		return parent.id.name
	}
	return undefined
}

function returnedElement(body) {
	let found
	walk(body, (node) => {
		if (found || node.type !== 'ReturnStatement' || !node.argument) {
			return
		}
		const argument = unwrap(node.argument)
		if (argument.type === 'JSXElement') {
			found = argument.openingElement
		}
	})
	return found
}

function unwrap(node) {
	let current = node
	while (current.type === 'ParenthesizedExpression') {
		current = current.expression
	}
	return current
}

function jsxAttributes(node) {
	const attributes = node.attributes.filter(attribute => attribute.type === 'JSXAttribute')
	return new Map(attributes.map(attribute => [attribute.name.name, attribute]))
}

function hasAccessibleName(attributes) {
	return attributes.has('aria-label') || attributes.has('aria-labelledby') || attributes.has('title')
}

function hasEscapeClose(context, attributes) {
	const handler = [...attributes.values()].find(attribute => ESCAPE_HANDLER.test(attribute.name.name))
	if (!handler) {
		return false
	}
	return CLOSE_CALL.test(context.sourceCode.getText(handler.value ?? handler))
}

function hasFocusPrimitive(context, attributes, node) {
	if ([...attributes.keys()].some(name => FOCUS_HELPER.test(name))) {
		return true
	}
	return FOCUS_HELPER.test(context.sourceCode.getText(node.parent))
}

function walk(node, visit) {
	if (!node || typeof node.type !== 'string') {
		return
	}
	visit(node)
	for (const key of Object.keys(node)) {
		if (key === 'parent') {
			continue
		}
		const value = node[key]
		if (Array.isArray(value)) {
			for (const child of value) {
				walk(child, visit)
			}
		}
		else if (value && typeof value.type === 'string') {
			walk(value, visit)
		}
	}
}

