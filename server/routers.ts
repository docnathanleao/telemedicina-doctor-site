import { router } from "./_core/trpc";
import { authRouter } from "./routers/auth";
import { systemRouter } from "./_core/systemRouter";
import { dashboardRouter } from "./routers/dashboard";
import { appointmentsRouter } from "./routers/appointments";

/**
 * This is the root router for the application.
 * It combines all the other routers into a single API.
 */
export const appRouter = router({
  /**
   * The new auth router, handling login and logout with Firebase.
   */
  auth: authRouter,

  /**
   * The existing system router, for health checks.
   */
  system: systemRouter,

  /**
   * Routers for the admin dashboard, recreated with mock data.
   */
  dashboard: dashboardRouter,
  appointments: appointmentsRouter,
});

// Export type for the client
export type AppRouter = typeof appRouter;
