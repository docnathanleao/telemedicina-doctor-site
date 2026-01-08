import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from "@shared/const";
import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { TrpcContext, TrpcUser } from "./context";

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;

// This middleware ensures that a user is authenticated.
const requireUser = t.middleware(async opts => {
  const { ctx, next } = opts;

  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      // The user is now guaranteed to be non-null.
      user: ctx.user as TrpcUser,
    },
  });
});

// This procedure can be used for any endpoint that requires a logged-in user.
export const protectedProcedure = t.procedure.use(requireUser);

// This middleware ensures that a user is an admin.
const requireAdmin = t.middleware(async opts => {
  const { ctx, next } = opts;

  // We can rely on 'requireUser' to have been called first,
  // so ctx.user is guaranteed to exist.
  if (!ctx.user.isAdmin) {
    throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user,
    },
  });
});

// This procedure can be used for endpoints that require admin privileges.
export const adminProcedure = protectedProcedure.use(requireAdmin);
