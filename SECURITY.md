# Security policy

## Reporting a vulnerability

Please report security problems **privately** through GitHub's
[private vulnerability reporting](https://github.com/PrinceJoseph-software/Cadence/security/advisories/new)
("Report a vulnerability" on the Security tab). Do not open a public issue.

Include what you found, how to reproduce it, and the impact you expect. You should receive an
acknowledgement within 7 days. Fixes are released as soon as practical, and reporters are credited
unless they prefer otherwise.

## Scope

In scope: the web app, the REST API (`/api/v1/*`), the service worker, the import parsers and the
Python reference service.

Especially welcome: anything that could send a user's conversation off their device, bypass
`CADENCE_API_KEYS`, defeat the rate limiter or CORS rules, or make an importer execute or fetch content.

Out of scope: denial of service by volume on a deployment you do not own, and findings that require
a compromised device or browser.

## Supported versions

Security fixes are made on the `main` branch.
