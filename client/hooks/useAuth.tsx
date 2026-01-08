import { trpc } from "../services/trpc";
import { auth } from "../services/firebase";
import type { User } from "firebase/auth";
import { onIdTokenChanged } from "firebase/auth";
import type { ReactNode } from "react";
import { createContext, useContext, useEffect, useState } from "react";

// The shape of the authentication context.
type AuthContextType = {
  user: User | null; // The Firebase user object.
  loading: boolean; // True while the initial user state is being determined.
};

// Create the React Context.
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * A provider component that wraps the application and makes the auth state
 * available to any child component.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // tRPC mutations for logging in and out on the backend.
  const loginMutation = trpc.auth.login.useMutation();
  const logoutMutation = trpc.auth.logout.useMutation();

  useEffect(() => {
    // onIdTokenChanged is the recommended observer for user state.
    // It runs on initial load and whenever the user's token changes.
    const unsubscribe = onIdTokenChanged(
      auth,
      async newUser => {
        setUser(newUser);
        setLoading(false);

        if (newUser) {
          // If a user is logged in, get their ID token...
          const idToken = await newUser.getIdToken();
          // ...and send it to the backend to create a session cookie.
          loginMutation.mutate({ idToken });
        } else {
          // If the user is logged out, clear the session cookie on the backend.
          logoutMutation.mutate();
        }
      },
      error => {
        console.error("Auth state change error:", error);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount.
    return () => unsubscribe();
  }, [loginMutation, logoutMutation]);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * A custom hook to easily access the auth context.
 * Throws an error if used outside of an AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
