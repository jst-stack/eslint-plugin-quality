# `no-shared-state-mutation`

Rejects in-place mutation of shared store state from components or views. Emit an action or return a new value instead.

```ts
// invalid
store.items.push(item)

// valid
store.addItem(item)
```
