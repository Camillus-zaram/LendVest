import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import type { User } from "./queries/types";
import { verifyToken, type CustomAuthPayload } from "./lib/jwt";
import { getJsonDb } from "./queries/json-db";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user?: User;
};

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const ctx: TrpcContext = { req: opts.req, resHeaders: opts.resHeaders };

  // Try custom JWT auth (x-auth-token header)
  try {
    const authHeader = opts.req.headers.get("x-auth-token");
    if (authHeader) {
      const payload = await verifyToken<CustomAuthPayload>(authHeader);
      if (payload && payload.type === "custom" && payload.userId) {
        const db = await getJsonDb();
        const user = db.data.users.find((u: any) => u.id === payload.userId);
        ctx.user = user;
      }
    }
  } catch {
    // Custom auth not present
  }

  return ctx;
}
