# `quality/no-unexplained-disable`

Requires every ESLint suppression directive (`eslint-disable`, `eslint-disable-next-line`, `eslint-disable-line`) to carry a `-- a concrete reason` description.

An unexplained disable hides the reason the rule exists. Record the reason inline, or for a recurring case add a scoped exception with an owner, reason, and expiry in `jst-exceptions.json`.

```ts
// invalid: no reason
// eslint-disable-next-line quality/no-dangerous-html

// valid: the reason is concrete
// eslint-disable-next-line quality/no-dangerous-html -- sanitized by sanitizeHtml before render
```

Related: `jst/disable-directive` rejects a suppression whose rule is mandatory; `jst-exceptions.json` is the only permitted relief.
