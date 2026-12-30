<!-- docs:generated:package-rule-projection -->
# quality/no-async-effect-race

Require cancellation or an active guard for asynchronous effect work.

- Identifier: quality/no-async-effect-race
- Prohibition: An asynchronous effect whose result can land after the effect was torn down or superseded.
- Repair command: npm run lint
- Canonical entry: https://github.com/jst-stack/jst/blob/main/docs/reference/quality-rules.md#qualityno-async-effect-race
- Owning package: @jst-stack/eslint-plugin-quality

This page is generated from js-template/docs/reference/rules.catalog.json. Edit the catalog and run npm run docs:generate in the template repository.
