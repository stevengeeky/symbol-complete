# Change Log

## 0.2.0

- Fixes #4: the opening and closing symbols are now settings, `symbol-complete.startSymbol`
  and `symbol-complete.endSymbol` (both default to `|`, so nothing changes unless you set
  them). Set both to `.` to type `.-->.` instead of `|-->|`. They are literal text; regex
  metacharacters are escaped for you.
- The built-in table moved from `symbol-complete.replacements` to `symbol-complete.symbols`,
  whose keys are the pattern *between* the symbols (`"alpha": "α"`).
  `symbol-complete.replacements` still exists for raw regular expressions matched exactly
  as written, so entries from earlier versions such as `"\\|lambda\\|": "λ"` keep working.
- Changing any `symbol-complete.*` setting takes effect immediately, no reload.
- When two patterns match at the cursor the longest wins (`||->|` gives ↦, not →).
- An invalid pattern in your settings is skipped instead of breaking every replacement.
- Requires VS Code 1.75 or later; activates after startup instead of on `*`.
- Matcher unit tests run with `npm test` (node only).

## 0.0.6 — 0.0.8

Minor undo issue fixed

## 0.0.2 — 0.0.5

Minor revisions

## 0.0.1

Initial release
