# `quality/no-flag-prop-combinations`

Rejects a `*Props` contract that declares more than the configured number of boolean variant props.

Several independent booleans (`isCompact`, `isPrimary`, `isLoading`, `hasIcon`) multiply into combinations nobody tests. Prefer one explicit `variant` prop, slots, or composition.

```tsx
// invalid: four independent booleans
export interface ButtonProps {
	isCompact?: boolean
	isLoading?: boolean
	isPrimary?: boolean
	hasIcon?: boolean
}

// valid: one explicit variant
export interface ButtonProps {
	variant?: 'primary' | 'secondary'
	size?: 'sm' | 'md'
}
```
