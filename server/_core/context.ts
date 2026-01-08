import type { CreateExpressContextOptions } from "@trpc/server/adapters/express";
import { parse } from "cookie";
import { adminAuth } from "./firebaseAdmin";

// We define a new user type that includes the isAdmin flag.
export type TrpcUser = {
  id: string; // Firebase User ID
  isAdmin: boolean;
};

export type TrpcContext = {
  req: CreateExpressContextOptions["req"];
  res: CreateExpressContextOptions["res"];
  user: TrpcUser | null;
};

export async function createContext(
  opts: CreateExpressContextOptions
): Promise<TrpcContext> {
  let user: TrpcUser | null = null;

  const cookieHeader = opts.req.headers.cookie;
  if (cookieHeader) {
    const cookies = parse(cookieHeader);
    const sessionCookie = cookies.session;

    if (sessionCookie) {
      try {
        const decodedToken = await adminAuth.verifySessionCookie(
          sessionCookie,
          true
        );
        // We check for the 'admin' custom claim on the decoded token.
        const isAdmin = decodedToken.admin === true;
        user = { id: decodedToken.uid, isAdmin };
      } catch (error) {
        // Session cookie is invalid.
        user = null;
      }
    }
  }

  return {
    req: opts.req,
    res: opts.res,
    user,
  };
}
