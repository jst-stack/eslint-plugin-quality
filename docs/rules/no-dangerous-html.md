# `no-dangerous-html`

Rejects `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, and `insertAdjacentHTML` unless the value is produced by a declared sanitizer.

```tsx
// invalid
export function Html({ markup }) {
	return <div dangerouslySetInnerHTML={{ __html: markup }} />
}

// valid: markup sanitized first
export function Html({ markup }) {
	return <div dangerouslySetInnerHTML={{ __html: sanitize(markup) }} />
}
```
