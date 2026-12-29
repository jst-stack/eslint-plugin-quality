# Changelog

## 1.0.0

- Ship six default-on quality profiles (core, react, runtime, architecture, security, accessibility) with a fixture corpus and a policy consistency gate.

## 0.2.4

- Restore @stylistic/eslint-plugin 5.x so it dedupes with @antfu/eslint-config and does not redefine the style plugin in generated apps.

## 0.2.3

- Allow @eslint/js 9.x so ESLint 9 installations resolve without a peer-dependency loop.

## 0.2.2

- Require Node.js 22.18.0 or newer, where type stripping for `.ts` ESLint configs is available.
- Cover Node.js 22.18.0 and 24.15.0 against ESLint 9 and 10 in CI.

## 0.2.1

- Ignore indivisible regular-expression literals in the line-length rule while retaining the limit for ordinary code.

## 0.2.0

- Reject long lines, multiple statements per line, nested ternaries, parameter mutation, nested assignments, callback pyramids, oversized functions, and complex boolean expressions.
- Add stable TypeScript stylistic presets to standalone syntax-only and type-aware configurations.
- Add adversarial and typed-lint regression suites.
- Make the benchmark validate both clean and intentionally invalid corpora instead of measuring ignored files.

## 0.1.2

- Add a rules-only preset for composition with an existing ESLint base config.

## 0.1.1

- Keep dependency resolution compatible with both supported ESLint majors.

## 0.1.0

- Introduce standalone syntax-only and type-aware TypeScript/React quality presets.
- Add configurable cognitive and structural complexity limits.
- Add focused rules for explained suppressions, boolean variant props, and heavy render calculations.
