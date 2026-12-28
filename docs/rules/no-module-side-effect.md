# `no-module-side-effect`

Rejects top-level calls that touch global objects, which run on import and break tree shaking and SSR.

```ts
// invalid
window.addEventListener('resize', update)

// valid
export function install() { window.addEventListener('resize', update) }
```
