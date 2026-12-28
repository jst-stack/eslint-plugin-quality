import { strict as assert } from 'node:assert'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { checkPolicyConsistency } from '../scripts/check-policy.mjs'

test('reports a consumer that hardcodes a quality limit instead of reading the policy', async () => {
	const root = await mkdtemp(resolve(tmpdir(), 'jst-quality-policy-'))
	try {
		await mkdir(resolve(root, 'rules'), { recursive: true })
		await writeFile(resolve(root, 'rules/clean.rule.mjs'), 'export const limits = policy.limits\n')
		assert.deepEqual(await checkPolicyConsistency(root), [])
		await writeFile(resolve(root, 'rules/hardcoded.rule.mjs'), 'export const limit = { maxLineLength: 160 }\n')
		const failures = await checkPolicyConsistency(root)
		assert.equal(failures.length, 1)
		assert.match(failures[0], /rules\/hardcoded\.rule\.mjs hardcodes limits\.maxLineLength/u)
	}
	finally {
		await rm(root, { force: true, recursive: true })
	}
})
