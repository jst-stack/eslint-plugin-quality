# `no-complex-workflow`

Rejects workflows that exceed the configured branch, depth, or statement limits. Split the workflow into named steps.

```ts
// invalid: deeply nested branching workflow
export function submit(order) {
	if (order.paid) { if (order.shipped) { if (order.refunded) { return 'closed' } } }
	return 'open'
}
```

Limits come from the loaded quality policy (`limits.maxDepth`, `limits.maxStatements`).
