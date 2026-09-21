/** Admin notifications via Resend. Cloudflare Workers can't send email directly,
 * so we POST to Resend's HTTP API. Fire-and-safe: every failure is caught and
 * logged so a notification problem can never break the auth flow that triggered it. */

export interface NotifyEnv {
  // Resend API key (worker secret). When unset, notifications are skipped with a log line.
  RESEND_API_KEY?: string;
  // Where signup alerts are delivered, e.g. "ritik@nishaana.com".
  NOTIFY_EMAIL_TO?: string;
  // Verified sender. Defaults to Resend's shared test sender, which can ONLY
  // deliver to the Resend account owner's own email — fine for admin alerts to
  // yourself. Switch to e.g. "Nishaana <noreply@nishaana.com>" once the domain
  // is verified in Resend to deliver anywhere.
  NOTIFY_EMAIL_FROM?: string;
  // Google Apps Script web-app URL that appends a login row to the tracking
  // sheet (see scripts/login-sheet-logger.gs). When unset, login logging is
  // skipped with a log line.
  GSHEET_WEBHOOK_URL?: string;
}

export interface LoginInfo {
  email: string;
  name?: string | null;
  userId: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  at?: Date | string | null;
}

interface SignupUser {
  id: string;
  email: string;
  name?: string | null;
  createdAt?: Date | string | null;
}

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const SEND_TIMEOUT_MS = 5000;

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === '"' ? "&quot;" : "&#39;",
  );
}

/** Low-level Resend send. Never throws — returns true on success. */
async function sendEmail(
  env: NotifyEnv,
  opts: {
    to: string;
    from?: string;
    replyTo?: string;
    subject: string;
    text: string;
    html: string;
    context: string;
  },
): Promise<boolean> {
  if (!env.RESEND_API_KEY) {
    console.log(`[notify] ${opts.context} to ${opts.to} — skipped (RESEND_API_KEY not set)`);
    return false;
  }
  const from = opts.from ?? env.NOTIFY_EMAIL_FROM ?? "Nishaana <onboarding@resend.dev>";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: opts.to,
        subject: opts.subject,
        text: opts.text,
        html: opts.html,
        ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`[notify] ${opts.context} failed (${res.status}) for ${opts.to}: ${detail}`);
      return false;
    }
    return true;
  } catch (err) {
    console.error(`[notify] ${opts.context} error for ${opts.to}:`, err);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

/** Sends a user their email-verification link. Never throws.
 * NOTE: goes to arbitrary user addresses, so NOTIFY_EMAIL_FROM must be a
 * Resend-verified domain (e.g. noreply@nishaana.com). The shared
 * onboarding@resend.dev sender only delivers to the Resend account owner. */
export async function sendVerificationEmail(
  env: NotifyEnv,
  user: { email: string; name?: string | null },
  url: string,
): Promise<void> {
  const name = user.name?.trim() || "there";
  const subject = "Verify your Nishaana email";
  const text =
    `Hi ${name},\n\n` +
    `Please verify your email address to finish setting up your Nishaana account:\n\n` +
    `${url}\n\n` +
    `If you didn't create this account, you can ignore this email.`;
  const html =
    `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.5">` +
    `<h2>Verify your email</h2>` +
    `<p>Hi ${escapeHtml(name)}, please verify your email to finish setting up your Nishaana account.</p>` +
    `<p><a href="${escapeHtml(url)}" style="display:inline-block;padding:12px 20px;background:#FF5A1F;` +
    `color:#fff;text-decoration:none;border-radius:8px;font-weight:600">Verify email</a></p>` +
    `<p style="color:#666;font-size:13px">Or paste this link into your browser:<br>${escapeHtml(url)}</p>` +
    `<p style="color:#666;font-size:13px">If you didn't create this account, you can ignore this email.</p>` +
    `</div>`;
  await sendEmail(env, { to: user.email, subject, text, html, context: "verification email" });
}

/** Appends a login event to the tracking Google Sheet via its Apps Script
 * web app. Never throws — a logging failure can't break login. */
export async function logLoginToSheet(env: NotifyEnv, info: LoginInfo): Promise<void> {
  if (!env.GSHEET_WEBHOOK_URL) {
    console.log(`[notify] login ${info.email} — sheet logging skipped (GSHEET_WEBHOOK_URL not set)`);
    return;
  }
  const payload = {
    at: (info.at ? new Date(info.at) : new Date()).toISOString(),
    email: info.email,
    name: info.name ?? "",
    userId: info.userId,
    ip: info.ipAddress ?? "",
    userAgent: info.userAgent ?? "",
  };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
  try {
    const res = await fetch(env.GSHEET_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`[notify] sheet login log failed (${res.status}) for ${info.email}: ${detail}`);
    }
  } catch (err) {
    console.error(`[notify] sheet login log error for ${info.email}:`, err);
  } finally {
    clearTimeout(timer);
  }
}

/** Emails the admin that a new user signed up. Never throws. */
export async function sendSignupNotification(env: NotifyEnv, user: SignupUser): Promise<void> {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL_TO) {
    console.log(
      `[notify] new signup ${user.email} — skipping email (RESEND_API_KEY / NOTIFY_EMAIL_TO not set)`,
    );
    return;
  }

  const from = env.NOTIFY_EMAIL_FROM ?? "Nishaana <onboarding@resend.dev>";
  const name = user.name?.trim() || "(no name)";
  const when = (user.createdAt ? new Date(user.createdAt) : new Date()).toISOString();
  const subject = `New Nishaana signup: ${user.email}`;
  const text =
    `A new user just signed up.\n\n` +
    `Email: ${user.email}\n` +
    `Name:  ${name}\n` +
    `User ID: ${user.id}\n` +
    `Signed up: ${when}\n`;
  const html =
    `<h2>New Nishaana signup</h2>` +
    `<table cellpadding="6" style="font-family:system-ui,sans-serif;font-size:14px">` +
    `<tr><td><strong>Email</strong></td><td>${escapeHtml(user.email)}</td></tr>` +
    `<tr><td><strong>Name</strong></td><td>${escapeHtml(name)}</td></tr>` +
    `<tr><td><strong>User ID</strong></td><td>${escapeHtml(user.id)}</td></tr>` +
    `<tr><td><strong>Signed up</strong></td><td>${escapeHtml(when)}</td></tr>` +
    `</table>`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
  try {
    const res = await fetch(RESEND_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: env.NOTIFY_EMAIL_TO, subject, text, html }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error(`[notify] signup email failed (${res.status}) for ${user.email}: ${detail}`);
    }
  } catch (err) {
    console.error(`[notify] signup email error for ${user.email}:`, err);
  } finally {
    clearTimeout(timer);
  }
}

export interface ContactMessage {
  name: string;
  email: string;
  message: string;
  /** Which form it came from, e.g. "contact" or "teams". */
  source?: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  at?: Date | string | null;
}

/** Emails the admin a website contact-form submission. Never throws —
 * returns true only when Resend accepted the message, so the route can tell
 * the visitor honestly whether it got through. */
export async function sendContactNotification(env: NotifyEnv, msg: ContactMessage): Promise<boolean> {
  if (!env.NOTIFY_EMAIL_TO) {
    console.log(`[notify] contact form from ${msg.email} — skipped (NOTIFY_EMAIL_TO not set)`);
    return false;
  }
  const name = msg.name.trim() || "(no name)";
  const source = msg.source?.trim() || "contact";
  const when = (msg.at ? new Date(msg.at) : new Date()).toISOString();
  const subject = `New Nishaana ${source} message from ${name}`;
  const text =
    `New message from the Nishaana website (${source} form).\n\n` +
    `Name:  ${name}\n` +
    `Email: ${msg.email}\n` +
    `Sent:  ${when}\n` +
    (msg.ipAddress ? `IP:    ${msg.ipAddress}\n` : "") +
    (msg.userAgent ? `Agent: ${msg.userAgent}\n` : "") +
    `\n---\n\n${msg.message}\n`;
  const html =
    `<div style="font-family:system-ui,sans-serif;font-size:14px;line-height:1.5">` +
    `<h2>New Nishaana ${escapeHtml(source)} message</h2>` +
    `<table cellpadding="6">` +
    `<tr><td><strong>Name</strong></td><td>${escapeHtml(name)}</td></tr>` +
    `<tr><td><strong>Email</strong></td><td><a href="mailto:${escapeHtml(msg.email)}">${escapeHtml(msg.email)}</a></td></tr>` +
    `<tr><td><strong>Sent</strong></td><td>${escapeHtml(when)}</td></tr>` +
    (msg.ipAddress ? `<tr><td><strong>IP</strong></td><td>${escapeHtml(msg.ipAddress)}</td></tr>` : "") +
    (msg.userAgent ? `<tr><td><strong>Agent</strong></td><td>${escapeHtml(msg.userAgent)}</td></tr>` : "") +
    `</table>` +
    `<hr style="border:none;border-top:1px solid #e5e5e5;margin:16px 0">` +
    `<div style="white-space:pre-wrap">${escapeHtml(msg.message)}</div>` +
    `</div>`;

  return sendEmail(env, {
    to: env.NOTIFY_EMAIL_TO,
    // Replying to the alert goes straight back to the person who wrote in.
    replyTo: msg.email,
    subject,
    text,
    html,
    context: "contact form email",
  });
}
