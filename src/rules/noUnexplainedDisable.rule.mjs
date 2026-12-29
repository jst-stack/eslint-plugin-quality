const DIRECTIVE = /eslint-disable(?:-next-line|-line)?\b(?<body>.*)/u
const REQUIRED_FIELDS = ['rule', 'file', 'owner', 'reason', 'expiresAt']
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/u

export const noUnexplainedDisable = {
	meta: {
		docs: {
			description: 'Require a concrete reason for every ESLint suppression and reject file-wide disables.',
			recommended: true,
			url: 'https://github.com/jst-stack/eslint-plugin-quality/blob/main/docs/rules/no-unexplained-disable.md',
		},
		messages: {
			fileWide: 'File-wide and config-wide disables are forbidden; suppress the exact rule on the exact line with a reason.',
			reason: 'Explain this suppression after `--` so reviewers can verify the exception.',
			unrecorded: 'This suppression has no active exception record (rule, file, owner, reason, expiresAt).',
		},
		schema: [{
			additionalProperties: false,
			properties: {
				exceptions: { items: { type: 'object' }, type: 'array' },
				requireReason: { type: 'boolean' },
			},
			type: 'object',
		}],
		type: 'suggestion',
	},
	create(context) {
		const options = context.options[0] ?? {}
		const exceptions = options.exceptions
		return {
			Program() {
				const filename = context.filename ?? ''
				for (const comment of context.sourceCode.getAllComments()) {
					const match = comment.value.match(DIRECTIVE)
					if (!match) {
						continue
					}
					if (/^eslint-disable(?:\s|$)/u.test(comment.value.trim())) {
						context.report({ messageId: 'fileWide', node: comment })
						continue
					}
					const body = match.groups?.body ?? ''
					if (options.requireReason !== false && !/\s--\s\S/u.test(body)) {
						context.report({ messageId: 'reason', node: comment })
						continue
					}
					if (Array.isArray(exceptions) && !covered(comment.value, filename, exceptions)) {
						context.report({ messageId: 'unrecorded', node: comment })
					}
				}
			},
		}
	},
}

function covered(text, filename, exceptions) {
	const rules = disabledRules(text)
	const active = exceptions.filter(record => validRecord(record) && isActive(record.expiresAt) && matchFile(record.file, filename))
	return rules.length > 0 && rules.every(rule => active.some(record => record.rule === rule))
}

function disabledRules(text) {
	const before = text.split('--')[0] ?? ''
	const rules = before.replace(DIRECTIVE, '').split(/[,\s]+/u).filter(Boolean)
	return rules
}

function validRecord(record) {
	return record !== null && typeof record === 'object'
		&& REQUIRED_FIELDS.every(field => typeof record[field] === 'string' && record[field].trim().length > 0)
		&& ISO_DATE.test(record.expiresAt)
}

function isActive(expiresAt) {
	return expiresAt >= new Date().toISOString().slice(0, 10)
}

function matchFile(pattern, filename) {
	if (pattern === filename) {
		return true
	}
	const normalized = filename.replaceAll('\\', '/')
	const expression = pattern.replaceAll('.', '\\.').replaceAll('**', '.*').replaceAll('*', '[^/]*')
	return new RegExp(`(?:^${expression}|/${expression})$`, 'u').test(normalized)
}

