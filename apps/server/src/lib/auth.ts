import { betterAuth } from "better-auth";
import type { BetterAuthPlugin } from "better-auth";
import { bearer } from "better-auth/plugins/bearer";
import { expo } from "@better-auth/expo";
import { dash } from "@better-auth/infra";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { eq } from "drizzle-orm";
import type { Db } from "./db";
import { user as userTable } from "../db/auth-schema";
import { sendSignupNotification, sendVerificationEmail, logLoginToSheet, type NotifyEnv } from "./notify";

export interface AuthEnv extends NotifyEnv {
  BETTER_AUTH_SECRET: string;
  APP_ORIGIN_WEB?: string;
  APP_SCHEME?: string;
  // Better Auth Infrastructure (optional hosted dashboard). The dash() plugin
  // is enabled only when BETTER_AUTH_API_KEY is set as a worker secret; without
  // it the plugin is skipped and auth runs fully local (no external calls).
  // apiUrl/kvUrl are optional overrides for the Better Auth cloud endpoints.
  BETTER_AUTH_API_KEY?: string;
  BETTER_AUTH_API_URL?: string;
  BETTER_AUTH_KV_URL?: string;
}

export function createAuth(db: Db, env: AuthEnv) {
  const scheme = env.APP_SCHEME ?? "fitnessos";
  const plugins: BetterAuthPlugin[] = [bearer(), expo()];
  if (env.BETTER_AUTH_API_KEY) {
    plugins.push(
      dash({
        apiKey: env.BETTER_AUTH_API_KEY,
        apiUrl: env.BETTER_AUTH_API_URL,
        kvUrl: env.BETTER_AUTH_KV_URL,
      }),
    );
  }
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, { provider: "sqlite" }),
    emailAndPassword: {
      enabled: true,
      // Verification email is sent on signup, but sign-in is NOT blocked, so
      // accounts created before email verification existed are never locked
      // out. NOTE (Better Auth 1.6): flipping this to `true` is the ONLY way to
      // also send the verification email on login — but it then BLOCKS every
      // unverified user from signing in. Do that only after a domain is
      // verified in Resend (NOTIFY_EMAIL_FROM), or real users can't receive the
      // link and would be permanently locked out.
      requireEmailVerification: false,
      sendResetPassword: async ({ user, url }) => {
        console.log(`[dev-only] password reset link for ${user.email}: ${url}`);
      },
    },
    emailVerification: {
      // Email the verification link via Resend when the account is created.
      // Once verified, this stops firing for that user. Reaching real user
      // inboxes requires a Resend-verified sender domain (NOTIFY_EMAIL_FROM).
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) => {
        await sendVerificationEmail(env, user, url);
      },
    },
    trustedOrigins: [
      env.APP_ORIGIN_WEB ?? "http://localhost:8081",
      `${scheme}://`,
      "exp://", // Expo Go dev client
    ],
    databaseHooks: {
      user: {
        create: {
          // Fires once per new account, after the user row is committed. We
          // await so the request keeps the Worker alive long enough to send,
          // but sendSignupNotification never throws — a notification failure
          // can't break signup.
          after: async (user) => {
            await sendSignupNotification(env, user);
          },
        },
      },
      session: {
        create: {
          // Fires on every session creation = every login (and the session
          // minted right after signup). We look up the email for the session's
          // user, then append a row to the tracking Google Sheet. Wrapped so a
          // failure here can never break login.
          after: async (session) => {
            try {
              const rows = await db
                .select({ email: userTable.email, name: userTable.name })
                .from(userTable)
                .where(eq(userTable.id, session.userId))
                .limit(1);
              const u = rows[0];
              if (!u) return;
              await logLoginToSheet(env, {
                email: u.email,
                name: u.name,
                userId: session.userId,
                ipAddress: session.ipAddress,
                userAgent: session.userAgent,
                at: session.createdAt,
              });
            } catch (err) {
              console.error("[notify] login sheet hook error:", err);
            }
          },
        },
      },
    },
    plugins,
  });
}
