# Security notes

## Current deployment model

Momentra is a browser-only demo. Accounts, roles, and event records live in the visitor's browser storage, and the JavaScript that checks permissions is delivered to that same visitor. A visitor can edit browser storage or run modified JavaScript, so client-side role checks cannot protect real accounts or private event data. Do not use this build for production identity, confidential information, or access control.

Production security requires a trusted authentication service and server-side authorization on every read and write, backed by a database with access controls. Keep password verification and role assignments on that server; never ship admin credentials or signing secrets to the browser.

## Safeguards in this demo

- New account passwords use salted PBKDF2-SHA-256 hashes; existing demo hashes are upgraded when the demo account signs in.
- Dynamic user content is HTML-escaped before rendering, and generated status classes use a fixed allowlist.
- The Vercel deployment sets a Content Security Policy and standard browser security headers.
- Signup requires a longer password than the demo sign-in form.

These safeguards reduce browser-side risks. They do not make localStorage authentication or client-side role checks suitable for production.
