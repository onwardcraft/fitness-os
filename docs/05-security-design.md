# 05 — Security Design

Threat model scope: a single-user-per-account health app holding **sensitive personal data** (body weight, photos, health-adjacent metrics). Privacy of progress photos and identity data is the highest-value asset. No payment data in Phase 1.

---

## 1. Authentication & token strategy

### Decision: server-side sessions (cookie), **not** JWT-in-localStorage
| Option | Verdict |
|---|---|
| JWT in localStorage | ❌ XSS-exfiltratable, hard to revoke |
| Stateless JWT in cookie | 🔶 revocation needs a denylist anyway |
| **Opaque session id in httpOnly cookie (server-side store)** | ✅ chosen — instant revoke, no token in JS reach |

- **Session record** in D1; **hot-validated via KV** (session id → user id + expiry) to keep edge auth ~O(1).
- **Cookie flags:** `HttpOnly; Secure; SameSite=Lax; Path=/`. "Remember me" extends `Max-Age` (e.g. 30d) vs session-cookie default.
- **Rotation:** new session id issued on login and on password change; **all other sessions invalidated** on password reset.
- **Where JWTs *do* appear:** short-lived, single-purpose **signed tokens** for email verification and password reset (HMAC-SHA256 with a server secret in Workers Secrets/KV), single-use, ≤1h TTL, stored hashed in `verification`. Presigned R2 URLs are time-boxed (minutes).

### Password handling
- Hash with **Argon2id** (memory-hard; Workers-compatible WASM build) — fallback **scrypt** if needed. Never bcrypt-with-low-cost.
- Min length 8 + breached-password check (k-anonymity range query against HIBP) at signup/reset.
- Constant-time comparison; generic error messages ("invalid email or password") to avoid user enumeration. Forgot-password always returns success regardless of email existence.

---

## 2. Session management
- Sessions table tracks `ip`, `user_agent`, `expires_at`; user can **view & revoke active sessions** (Phase 2 "devices" screen).
- Idle + absolute expiry (e.g. 30-day absolute, sliding refresh).
- Logout clears cookie + deletes session row + KV entry.
- DO/WebSocket connections re-validate the session id on connect and reject on expiry.

---

## 3. CSRF protection
- SameSite=Lax cookie blocks most cross-site POSTs.
- **Double-submit token** for all state-changing requests: a CSRF token issued per session, sent in `X-CSRF-Token` header, compared to a cookie-bound value. Hono `csrf()` middleware enforces Origin/Referer allowlist as defense-in-depth.
- WebSocket upgrade checks `Origin`.

---

## 4. Rate limiting & abuse control
KV-backed **token-bucket** keyed by IP and by user:
| Surface | Limit (indicative) |
|---|---|
| `/auth/sign-in`, `/auth/forgot`, `/auth/reset` | 5 / 15 min / IP + per-email backoff |
| `/auth/sign-up` | 3 / hour / IP |
| Write endpoints (sets/water/meals) | 120 / min / user |
| Read endpoints | 600 / min / user |
| Photo presign | 30 / hour / user |
- Cloudflare WAF + Bot Management in front; 429 with `Retry-After`.
- Exponential backoff + (optional) Turnstile challenge on repeated auth failures.

---

## 5. Input validation & output encoding
- **Zod schemas validate every** body/query/param at the Hono boundary; the same schemas drive the client forms (one source of truth). Reject unknown keys (`.strict()`).
- Numeric domain bounds enforced (weights, reps, macros, ml) — see DB doc §5.
- Drizzle uses **parameterized queries** exclusively → no SQL injection; no string-built SQL.
- React escapes by default; `dangerouslySetInnerHTML` is banned by lint rule. User notes rendered as text.
- File uploads: content-type pinned in the presigned URL, max size enforced, server re-validates dimensions/type after upload before marking `ready`; only image/* accepted.

---

## 6. Encryption
- **In transit:** TLS 1.3 everywhere (Cloudflare-terminated); HSTS preload; no mixed content.
- **At rest:** D1 and R2 encrypted at rest by Cloudflare. Progress photos in **private** R2 buckets, never public; access only via short-lived signed URLs scoped to the owner.
- **Secrets:** app secrets (HMAC keys, email API key, VAPID keys) in **Workers Secrets**; never in code or client bundle. Rotated on a schedule.
- **PII minimization:** store only what's needed; hash user id in logs; don't log request bodies of auth/photo endpoints.

---

## 7. Authorization (row-level isolation)
- Every authed handler derives `userId` from the session — never from the request body.
- Every query filters `WHERE user_id = :userId`; a shared `scopedDb(userId)` helper enforces this so a forgotten filter can't leak another user's data.
- Object ownership re-checked on every `:id` route (the row must belong to the caller) → prevents IDOR.

---

## 8. Security headers & CSP
```
Content-Security-Policy: default-src 'self';
  img-src 'self' https://imagedelivery.net data: blob:;
  connect-src 'self' wss://<worker-host>;
  script-src 'self'; style-src 'self' 'unsafe-inline';
  frame-ancestors 'none'; base-uri 'self'; form-action 'self'
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), camera=(), microphone=()
X-Frame-Options: DENY
```
Set via Hono `secureHeaders()` + explicit CSP middleware.

---

## 9. Audit logging
- `audit_logs` records security-relevant events: `auth.login/logout/failed`, `auth.reset`, `password.change`, `session.revoke`, `data.export`, `account.delete`, `photo.delete`.
- Captures actor user id, source IP, action, entity, timestamp, minimal metadata (no secrets/PII bodies).
- Immutable/append-only (no update/delete paths); retained ≥ 1 year; queryable by user id and action.
- Surfaced to the user in a "recent account activity" view (Phase 2).

---

## 10. Privacy, compliance & data lifecycle
- **GDPR-aligned** even pre-requirement: export (portability), delete (erasure with 30-day grace then hard purge incl. R2 objects), clear consent on signup.
- Health/body data treated as sensitive: not used for any secondary purpose; no third-party analytics SDKs on authed pages (use first-party Cloudflare/Analytics Engine).
- Transactional email only (no marketing without opt-in).
- Documented data map: what's stored, where (D1/R2/KV), retention, and deletion path.

---

## 11. Dependency & supply-chain security
- Lockfile committed; **Dependabot/Renovate** PRs; CI runs `npm audit` / `osv-scanner` and fails on high severity.
- Minimal dependencies on Workers (smaller attack surface, faster cold start).
- SBOM generated in CI; provenance via GitHub OIDC → Cloudflare (no long-lived deploy keys).
- Secret scanning (GitHub) on the repo; pre-commit hook blocks accidental secrets.

---

## 12. Abuse, DoS & resilience
- Cloudflare DDoS protection + WAF managed rules in front of the Worker (built-in).
- Per-user write quotas (above) prevent storage abuse.
- Queue consumers are idempotent and have dead-letter queues; retries are bounded.
- Graceful degradation: if KV session cache misses, fall back to D1; if Queue is delayed, user-facing writes still succeed (emails/thumbnails are async).

---

## 13. Security checklist (pre-launch gate)
- [ ] All endpoints behind `requireUser` except `/health`, auth, marketing.
- [ ] Every query scoped by `user_id`; IDOR tests pass.
- [ ] Argon2id hashing; breached-password check live.
- [ ] CSRF + SameSite + Origin checks on all mutations & WS.
- [ ] Rate limits active on auth + write paths.
- [ ] CSP/HSTS/headers verified (securityheaders scan A+).
- [ ] R2 buckets private; signed-URL TTL ≤ 15 min; no public ACLs.
- [ ] Secrets only in Workers Secrets; none in client bundle (build-time check).
- [ ] Audit logging on all auth/account/photo events.
- [ ] Export + delete flows tested end-to-end (incl. R2 purge).
- [ ] Dependency scan clean; SBOM produced.
