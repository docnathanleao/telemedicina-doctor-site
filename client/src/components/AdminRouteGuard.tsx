import { useAuth } from "../../hooks/useAuth";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Loader2 } from "lucide-react";

/**
 * A component that acts as a guard for routes that require authentication.
 * It checks the user's auth state and redirects to the login page if they are not authenticated.
 */
export function AdminRouteGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    // If the auth state is not loading and there is no user, redirect to the login page.
    if (!loading && !user) {
      setLocation("/admin/login");
    }
  }, [user, loading, setLocation]);

  // While the auth state is loading, show a full-screen loader.
  if (loading) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  // If there is a user, render the protected content.
  if (user) {
    return <>{children}</>;
  }

  // If no user and not loading (during the brief moment before the redirect effect runs),
  // render null to avoid a flash of unprotected content.
  return null;
}
