import { router } from "./_core/trpc";
import { authRouter } from "./routers/auth";
import { systemRouter } from "./_core/systemRouter";
import { dashboardRouter } from "./routers/dashboard";
import { appointmentsRouter } from "./routers/appointments";
import { patientRouter } from "./routers/patient";
import { blogRouter } from "./routers/blog";
import { reviewRouter } from "./routers/review";
import { availabilityRouter, blockedDateRouter } from "./routers/availability";
import { faqRouter } from "./routers/faq";
import { tcleRouter, documentRouter, emailRouter, emailReminderRouter } from "./routers/document";
import { patientAuthRouter, adminAuthRouter } from "./routers/patientAuth";

/**
 * This is the root router for the application.
 * It combines all the other routers into a single API.
 */
export const appRouter = router({
  /**
   * Auth routers
   */
  auth: authRouter,
  patientAuth: patientAuthRouter,
  adminAuth: adminAuthRouter,

  /**
   * System router
   */
  system: systemRouter,

  /**
   * Dashboard and admin routers
   */
  dashboard: dashboardRouter,
  appointments: appointmentsRouter,
  appointment: appointmentsRouter, // Alias for compatibility
  patient: patientRouter,
  
  /**
   * Content routers
   */
  blog: blogRouter,
  review: reviewRouter,
  faq: faqRouter,
  
  /**
   * Availability routers
   */
  availability: availabilityRouter,
  blockedDate: blockedDateRouter,
  
  /**
   * Document and communication routers
   */
  tcle: tcleRouter,
  document: documentRouter,
  email: emailRouter,
  emailReminder: emailReminderRouter,
});

// Export type for the client
export type AppRouter = typeof appRouter;
