import { createMiddleware } from "hono/factory";
import type { Bindings, Variables } from "../index";

export interface AuthedVariables extends Variables {
  userId: string;
}

/** Attaches `userId` from the Better Auth session, or responds 401. */
export const requireAuth = createMiddleware<{ Bindings: Bindings; Variables: AuthedVariables }>(
  async (c, next) => {
    const session = await c.get("auth").api.getSession({ headers: c.req.raw.headers });
    if (!session) {
      return c.json({ error: "unauthorized" }, 401);
    }
    c.set("userId", session.user.id);
    await next();
  },
);
