import { router } from "./_core/trpc";
import { authRouter } from "./routers/auth";
import { systemRouter } from "./_core/systemRouter";

export const appRouter = router({
  /**
   * The new auth router, handling login and logout with Firebase.
   */
  auth: authRouter,

  /**
   * The existing system router, for health checks.
   */
  system: systemRouter,
});

// Export type for the client
export type AppRouter = typeof appRouter;
