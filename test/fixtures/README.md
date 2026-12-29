# Fixture corpus

Each directory is one fixture family. A family holds an `expected.json`
declaring the outcome the corpus must observe.

```json
[{ "rule": "no-unexplained-disable", "outcome": "error", "input": "// eslint-disable-next-line quality/no-async-component\nexport const value = 1" }]
```

- `rule`: the quality rule name without the `quality/` prefix.
- `outcome`: `error`, `warning`, or `allowed`.
- `input`: inline source text.
- `filename`: optional project path used for linting.

The corpus fails when a rule has no fixture and reports the number of fixtures
per rule.

