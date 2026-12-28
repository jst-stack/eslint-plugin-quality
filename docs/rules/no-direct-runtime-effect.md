# `no-direct-runtime-effect`

Keeps direct browser runtime calls (storage, cookies, geolocation, media) behind an adapter so they can be replaced in tests and SSR.

```ts
// invalid
export function save(value) { window.localStorage.setItem('value', value) }

// valid
export function save(storage, value) { storage.setItem('value', value) }
```
