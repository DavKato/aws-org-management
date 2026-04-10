# CLAUDE.md

After any write or edit, run `pnpm check` (Biome lint + format) and `pnpm test` (Vitest).

Configuration is split:

- `lib/config.ts` — public config (OUs, accounts, SSO users, permission sets)
- `lib/config.local.ts` — git-ignored secrets (account IDs, SSO ARN, user principal IDs).
