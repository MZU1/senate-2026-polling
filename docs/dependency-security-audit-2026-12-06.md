# Dependency security audit — 2026-12-06

## Scope and result

Audited both npm lockfiles on the private working branch:

- Root service and ingestion dependencies: `npm audit --audit-level=high`
- Web application dependencies: `cd web && npm audit --audit-level=high`

Before remediation, the root lockfile reported two high-severity vulnerable packages (`source-map-js` and `undici`); the web lockfile reported one high-severity package (`source-map-js`). These are dependency findings, not proof of exploitation.

After regeneration and verification, both audit reports returned:

- critical: 0
- high: 0
- moderate: 0
- low: 0

## Remediation

| Dependency | Previous locked version | Verified locked version | Change |
|---|---:|---:|---|
| `source-map-js` (root) | 1.2.1 | 1.3.0 | Root override to `^1.2.2` |
| `source-map-js` (web) | 1.2.1 | 1.3.0 | Web override to `^1.2.2` |
| `undici` | 8.12.1 | 8.14.1 | Root override to `^8.12.4` |
| `vite` | 5.4.21 | 6.4.6 | Upgrade to maintained, patched 6.4 line |
| `esbuild` (web) | 0.21.5 | 0.25.12 | Updated through Vite 6 dependency range |

The `source-map-js` advisory GHSA-68fv-2mgg-jv7q affects versions below 1.2.2 and describes event-loop denial of service through indexed source-map offsets. The `undici` 8.12.1 release was in the affected range for multiple high-severity advisories; 8.12.2 and later contain the fixes. Vite 5.4.21 was outside the supported release lines and affected by multiple advisories; Vite 6.4.6 includes the subsequent security fixes, including GHSA-p4f5-76q4-ffq7.

References:

- https://github.com/advisories/GHSA-68fv-2mgg-jv7q
- https://github.com/advisories/GHSA-4w7w-5xrc-9h26
- https://github.com/advisories/GHSA-2m5v-pch6-74hx
- https://github.com/advisories/GHSA-qrxm-fqhp-jwvm
- https://github.com/advisories/GHSA-xjj6-f33q-929c
- https://github.com/advisories/GHSA-p4f5-76q4-ffq7
- https://vite.dev/releases

## CI controls added

The regular CI workflow now runs `npm audit --audit-level=high` against both root and web dependencies. A new high-severity finding fails CI. The temporary lockfile-refresh workflow used for remediation was removed after the lockfiles were committed.

## Verification

The CI run on the working branch completed successfully after the lockfile updates:

- `npm ci` — root and web
- both high-severity npm audit gates
- full `npm test` suite
- API/ingestion TypeScript type-check
- web production build

The private reviewer console remains undeployed. This audit does not change the separate Cloudflare Access deployment requirements, database migration requirements, or staging end-to-end checks.
