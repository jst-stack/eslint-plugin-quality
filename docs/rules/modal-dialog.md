# `modal-dialog`

Requires modal components and `role="dialog"`/`role="alertdialog"` elements to provide a focus primitive and an Escape close path.

```tsx
// valid
export function SettingsDialog({ title }) {
	return <dialog aria-label={title}><span /></dialog>
}

// invalid: no dialog semantics
export function SettingsDialog({ title }) {
	return <div aria-label={title}><span /></div>
}
```
