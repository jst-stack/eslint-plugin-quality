# @jst-stack/eslint-plugin-quality

Strict, composable TypeScript and React quality rules without a required project architecture.

## Install

```bash
npm install --save-dev eslint typescript @jst-stack/eslint-plugin-quality
```

```js
import quality from '@jst-stack/eslint-plugin-quality'

export default [
	...quality.configs.recommended,
]
```

Type-aware linting starts the TypeScript project service and costs more than syntax-only linting:

```js
export default [
	...quality.configs.recommendedTypeChecked({
		projectService: true,
		tsconfigRootDir: import.meta.dirname,
	}),
]
```

## Supported versions

- Node.js `>=22.18.0`
- ESLint `^9.5.0 || ^10.0.0`
- TypeScript `>=5.0.0 <6.1.0`

## Exported API

| Export | Shape |
| --- | --- |
| `.` | default plugin with `configs.recommended`, `configs.recommendedTypeChecked(options)`, `createConfig(policy)`, `createRulesConfig(policy)`, `defaultPolicy`, `meta`, `rules` |

Choose one quality preset: `recommended` as a standalone base, `recommendedTypeChecked()` when type-aware rules are worth the extra lint cost, or `createRulesConfig()` when an existing base config already owns TypeScript and React correctness. Do not combine those three entry points.

## Documentation

- [Quality rules](https://github.com/jst-stack/jst/blob/main/docs/reference/quality-rules.md)
- [Configuration reference](https://github.com/jst-stack/jst/blob/main/docs/reference/configuration.md)
- [Choosing package composition](https://github.com/jst-stack/jst/blob/main/docs/decisions/choosing-package-composition.md)
