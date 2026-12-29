import { strict as assert } from 'node:assert'
import { readdir, readFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { Linter } from 'eslint'
import plugin from '../src/index.mjs'

const fixturesRoot = resolve(dirname(fileURLToPath(import.meta.url)), 'fixtures')
const linter = new Linter({ configType: 'flat' })

const config = [
	{
		files: ['**/*.{js,jsx,mjs,ts,tsx}'],
		languageOptions: { ecmaVersion: 'latest', parserOptions: { ecmaFeatures: { jsx: true } }, sourceType: 'module' },
		plugins: { quality: plugin },
		rules: Object.fromEntries(Object.keys(plugin.rules).map(name => [`quality/${name}`, 'error'])),
	},
]

test('every quality rule has at least one fixture', async () => {
	const coverage = await ruleCoverage()
	const uncovered = Object.keys(plugin.rules).filter(name => !coverage.has(name))
	assert.deepEqual(uncovered, [], `Rules without a fixture: ${uncovered.join(', ')}`)
})

test('every fixture produces its declared outcome', async () => {
	for (const family of await collectFamilies(fixturesRoot)) {
		for (const entry of await readExpected(family)) {
			await assertCase(family, entry)
		}
	}
})

test('reports rule coverage for every rule', async () => {
	const coverage = await ruleCoverage()
	const report = Object.keys(plugin.rules)
		.sort()
		.map(name => `${name}: ${coverage.get(name) ?? 0} fixture(s)`)
	assert.equal(report.length, Object.keys(plugin.rules).length)
})

async function ruleCoverage() {
	const coverage = new Map()
	for (const family of await collectFamilies(fixturesRoot)) {
		for (const entry of await readExpected(family)) {
			coverage.set(entry.rule, (coverage.get(entry.rule) ?? 0) + 1)
		}
	}
	return coverage
}

async function assertCase(family, entry) {
	const code = entry.input
	const filename = entry.filename ?? 'src/features/postsFeed/ui/postsFeed.component.tsx'
	const messages = linter.verify(code, entry.options ? withOptions(entry) : config, { filename })
	const ruleMessages = messages.filter(message => message.ruleId === `quality/${entry.rule}`)
	const actual = ruleMessages.length > 0 ? 'error' : 'allowed'
	assert.equal(actual, entry.outcome, `${family}: ${entry.rule} expected ${entry.outcome} but observed ${actual}`)
}

async function collectFamilies(root) {
	const entries = await readdir(root, { withFileTypes: true })
	const families = []
	for (const entry of entries) {
		if (!entry.isDirectory()) {
			continue
		}
		const path = join(root, entry.name)
		if (await hasExpected(path)) {
			families.push(path)
			continue
		}
		families.push(...(await collectFamilies(path)))
	}
	return families.sort()
}

async function hasExpected(path) {
	try {
		await readFile(join(path, 'expected.json'), 'utf8')
		return true
	}
	catch {
		return false
	}
}

async function readExpected(family) {
	const raw = JSON.parse(await readFile(join(family, 'expected.json'), 'utf8'))
	const entries = Array.isArray(raw) ? raw : [raw]
	for (const entry of entries) {
		assert.ok(typeof entry.rule === 'string' && entry.rule.length > 0, `${family}: rule is required`)
		assert.ok(['allowed', 'error', 'warning'].includes(entry.outcome), `${family}: unknown outcome ${entry.outcome}`)
		assert.equal(typeof entry.input, 'string', `${family}: input is required`)
	}
	return entries
}


function withOptions(entry) {
	return [
		...config,
		{ rules: { [`quality/${entry.rule}`]: ['error', ...entry.options] } },
	]
}
