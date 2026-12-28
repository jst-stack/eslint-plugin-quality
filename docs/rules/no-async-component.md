# `quality/no-async-component`

Rejects `async` React components and components typed to return a `Promise`.

An async component suspends the render tree without a boundary, makes rejection handling impossible in the caller, and hides data loading inside the view layer. Move the orchestration to an action, store, view model, or service and pass the resolved data in as props.

```tsx
// invalid: the component awaits inside render
export async function OrdersPage() {
	const orders = await loadOrders()
	return <OrderList orders={orders} />
}

// valid: data arrives through props
export function OrdersPage({ orders }: OrdersPageProps) {
	return <OrderList orders={orders} />
}
```

Related: `quality/no-direct-runtime-effect`, `quality/no-async-effect-race`.
