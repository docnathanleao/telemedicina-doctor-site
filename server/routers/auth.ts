import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { adminAuth } from "../_core/firebaseAdmin";
import { publicProcedure, router } from "../_core/trpc";

export const authRouter = router({
  /**
   * Exchanges a Firebase ID token for a session cookie.
   */
  login: publicProcedure
    .input(z.object({ idToken: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const { idToken } = input;
      const { res } = ctx;

      // Session expires in 14 days.
      const expiresIn = 60 * 60 * 24 * 14 * 1000;

      try {
        const sessionCookie = await adminAuth.createSessionCookie(idToken, {
          expiresIn,
        });

        const options = {
          maxAge: expiresIn,
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          path: "/",
          sameSite: "lax" as const,
        };

        res.cookie("session", sessionCookie, options);

        return { status: "success" };
      } catch (error) {
        console.error("Login failed:", error);
        throw new TRPCError({
          code: "UNAUTHORIZED",
          message: "Failed to verify ID token or create session cookie.",
        });
      }
    }),

  /**
   * Clears the session cookie, logging the user out.
   */
  logout: publicProcedure.mutation(({ ctx }) => {
    const { res } = ctx;

    // Clear the cookie by setting an expiration date in the past.
    const options = {
      expires: new Date(0),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      sameSite: "lax" as const,
    };

    res.cookie("session", "", options);

    return { status: "success" };
  }),
});
