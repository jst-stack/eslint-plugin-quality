# `quality/no-heavy-render-work`

Rejects configured aggregation and sorting calls (`sort`, `reduce`, `filter(...).map(...)` chains) inside an obvious React component body.

The work re-runs on every render and is invisible in profiling. Move the calculation into a model, selector, or view model and memoize at that boundary instead of inside the component.

```tsx
// invalid: sorts on every render
export function OrderList({ orders }: OrderListProps) {
	const sorted = orders.sort((a, b) => a.total - b.total)
	return <ul>{sorted.map(order => <li key={order.id}>{order.total}</li>)}</ul>
}

// valid: the selector owns the sort
export function OrderList({ orders }: OrderListProps) {
	const sorted = selectSortedOrders(orders)
	return <ul>{sorted.map(order => <li key={order.id}>{order.total}</li>)}</ul>
}
```
