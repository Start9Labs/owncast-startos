# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **`-webserverport`, `-webserverip` and `-rtmpport` are saved to the database, not per-run overrides.** `main.ts` and `ownerScript` both pass them to re-assert the bound ports; keep the two in step, and never pass any other value, or it sticks.
- **Don't pass `-adminpassword` from `main.ts`.** It rewrites the hash on every start, so a password the user changed in the dashboard would revert; the password is applied only by `ownerScript`, with Owncast stopped.
- **Owncast's settings live in its SQLite database as gob-encoded values** — never write them with `sqlite3`. Change one through the admin API, as `ownerScript` does.
