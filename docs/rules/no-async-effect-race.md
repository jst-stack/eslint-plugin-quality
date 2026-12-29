# `no-async-effect-race`

Rejects `async` effect callbacks and unguarded async work inside effects, which produce race conditions on re-render and unmount.

```tsx
// valid
useEffect(() => {
	let cancelled = false
	load().then(result => { if (!cancelled) setResult(result) })
	return () => { cancelled = true }
}, [])

// invalid
useEffect(async () => { await load() }, [])
```
