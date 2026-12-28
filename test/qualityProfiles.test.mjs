import assert from 'node:assert/strict'
import test from 'node:test'
import plugin from '../src/index.mjs'

const PROFILES = ['core', 'react', 'runtime', 'architecture', 'security', 'accessibility']

test('every quality profile is selectable alone', () => {
	for (const name of PROFILES) {
		assert.equal(typeof plugin.configs[name], 'function', `profile ${name} must be exported`)
		const configs = plugin.configs[name]()
		assert.ok(Array.isArray(configs) && configs.length > 0, `profile ${name} must return config entries`)
		assert.ok(configs.every(config => config.files), `profile ${name} entries must be scoped to files`)
	}
})

test('recommended enables every quality profile by default', () => {
	const rules = new Set()
	for (const config of plugin.configs.recommended) {
		for (const rule of Object.keys(config.rules ?? {})) {
			rules.add(rule)
		}
	}
	for (const expected of [
		'quality/modal-dialog',
		'quality/no-async-effect-race',
		'quality/no-complex-workflow',
		'quality/no-dangerous-html',
		'quality/no-direct-runtime-effect',
		'quality/no-module-side-effect',
		'quality/no-shared-state-mutation',
	]) {
		assert.ok(rules.has(expected), `recommended must enable ${expected}`)
	}
})

test('a defect from each quality class fails under the recommended config', async () => {
	const { ESLint } = await import('eslint')
	const eslint = new ESLint({ overrideConfig: plugin.configs.recommended, overrideConfigFile: true })
	const defects = [
		['core', 'export function decide(a) { if (a) { if (a) { if (a) { if (a) { return true } } } } return false }'],
		['react', 'export function useOrders() { useEffect(async () => { await load() }, []) }'],
		['runtime', 'export function save(value) { window.localStorage.setItem("value", value) }'],
		['architecture', 'export async function checkout(order) { await a(); await b(); if (order.a) { await c() } if (order.b) { await d() } if (order.c) { await e() } return await f() }'],
		['security', 'export function Html({ markup }) { return <div dangerouslySetInnerHTML={{ __html: markup }} /> }'],
		['accessibility', 'export function SettingsDialog({ title }) { return <div aria-label={title}><span /></div> }'],
	]
	for (const [label, code] of defects) {
		const [result] = await eslint.lintText(code, { filePath: `src/features/${label}/ui/${label}.component.tsx` })
		assert.ok(result.messages.some(message => String(message.ruleId).startsWith('quality/') || message.ruleId === 'complexity' || message.ruleId === 'max-depth'), `${label} defect must fail`)
	}
})

