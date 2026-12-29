import { readdir, readFile } from 'node:fs/promises'
import { relative as relativePath, resolve, sep } from 'node:path'
import process from 'node:process'
import { pathToFileURL } from 'node:url'
import { defaultQualityPolicy } from '../src/configs/qualityPolicy.config.mjs'

const SOURCE_ROOT = resolve(import.meta.dirname, '..', 'src')
const POLICY_FILE = 'src/configs/qualityPolicy.config.mjs'
const ROOT = resolve(import.meta.dirname, '..')

const HARDCODED = [
	{ key: 'limits.maxLineLength', pattern: /maxLineLength:\s*(\d+)/gu },
	{ key: 'limits.maxLines', pattern: /maxLines:\s*(\d+)/gu },
	{ key: 'limits.maxDepth', pattern: /maxDepth:\s*(\d+)/gu },
	{ key: 'limits.complexity', pattern: /complexity:\s*(\d+)/gu },
]

export async function checkPolicyConsistency(root = SOURCE_ROOT) {
	const failures = []
	const policyFile = resolve(ROOT, POLICY_FILE)
	for (const file of await listSourceFiles(root)) {
		const relative = relativePath(root, file).split(sep).join('/')
		if (file === policyFile) {
			continue
		}
		const text = await readFile(file, 'utf8')
		for (const entry of HARDCODED) {
			if (entry.pattern.test(text)) {
				failures.push(`${relative} hardcodes ${entry.key}; read it from the loaded quality policy instead.`)
			}
			entry.pattern.lastIndex = 0
		}
	}
	if (typeof defaultQualityPolicy.limits.maxLineLength !== 'number') {
		failures.push('defaultQualityPolicy.limits.maxLineLength must be a number.')
	}
	return failures
}

async function listSourceFiles(directory) {
	const entries = await readdir(directory, { withFileTypes: true })
	const files = []
	for (const entry of entries) {
		const path = resolve(directory, entry.name)
		if (entry.isDirectory()) {
			files.push(...await listSourceFiles(path))
		}
		else if (entry.name.endsWith('.mjs')) {
			files.push(path)
		}
	}
	return files
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const failures = await checkPolicyConsistency()
	if (failures.length) {
		for (const failure of failures) {
			process.stderr.write(`${failure}\n`)
		}
		process.exitCode = 1
	}
	else {
		process.stdout.write('Quality policy is consistent.\n')
	}
}