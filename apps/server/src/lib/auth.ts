import { betterAuth } from "better-auth";
import { bearer } from "better-auth/plugins/bearer";
import { expo } from "@better-auth/expo";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import type { Db } from "./db";

export interface AuthEnv {
  BETTER_AUTH_SECRET: string;
  APP_ORIGIN_WEB?: string;
  APP_SCHEME?: string;
}

export function createAuth(db: Db, env: AuthEnv) {
  const scheme = env.APP_SCHEME ?? "fitnessos";
  return betterAuth({
    secret: env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, { provider: "sqlite" }),
    emailAndPassword: {
      enabled: true,
      // Real verification/reset email delivery is deferred (Phase 5 backlog
      // item — real transactional email via Resend). Accounts are usable
      // immediately; the reset-password request succeeds but no email is
      // actually sent yet, so the link is logged for local dev visibility.
      requireEmailVerification: false,
      sendResetPassword: async ({ user, url }) => {
        console.log(`[dev-only] password reset link for ${user.email}: ${url}`);
      },
    },
    trustedOrigins: [
      env.APP_ORIGIN_WEB ?? "http://localhost:8081",
      `${scheme}://`,
      "exp://", // Expo Go dev client
    ],
    plugins: [bearer(), expo()],
  });
}
