import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { httpBatchLink } from "@trpc/client";
import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "../hooks/useAuth";
import { trpc } from "./lib/trpc";
import superjson from "superjson";
import { AdminRouteGuard } from "./components/AdminRouteGuard"; // Import the guard

// Public pages
import Home from "./pages/Home";
import Agendar from "./pages/Agendar";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Avaliar from "./pages/Avaliar";

// Admin pages
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminConsultas from "./pages/admin/Consultas";
import AdminPacientes from "./pages/admin/Pacientes";
import AdminBlog from "./pages/admin/BlogAdmin";
import AdminDisponibilidade from "./pages/admin/Disponibilidade";
import AdminAvaliacoes from "./pages/admin/Avaliacoes";
import AdminFaq from "./pages/admin/FaqAdmin";
import AdminLembretes from "./pages/admin/Lembretes";
import PatientLogin from "./pages/PatientLogin";
import PatientDashboard from "./pages/PatientDashboard";
import AdminLogin from "./pages/AdminLogin";

function Router() {
  return (
    <Switch>
      {/* Public routes (no changes here) */}
      <Route path="/" component={Home} />
      <Route path="/agendar" component={Agendar} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/avaliar/:appointmentId" component={Avaliar} />

      {/* Admin Login - doesn't need a guard */}
      <Route path="/admin/login" component={AdminLogin} />

      {/* Protected Admin Routes */}
      <Route path="/admin">
        <AdminRouteGuard>
          <AdminLayout>
            <AdminDashboard />
          </AdminLayout>
        </AdminRouteGuard>
      </Route>
      <Route path="/admin/consultas">
        <AdminRouteGuard>
          <AdminLayout>
            <AdminConsultas />
          </AdminLayout>
        </AdminRouteGuard>
      </Route>
      <Route path="/admin/pacientes">
        <AdminRouteGuard>
          <AdminLayout>
            <AdminPacientes />
          </AdminLayout>
        </AdminRouteGuard>
      </Route>
      <Route path="/admin/blog">
        <AdminRouteGuard>
          <AdminLayout>
            <AdminBlog />
          </AdminLayout>
        </AdminRouteGuard>
      </Route>
      <Route path="/admin/disponibilidade">
        <AdminRouteGuard>
          <AdminLayout>
            <AdminDisponibilidade />
          </AdminLayout>
        </AdminRouteGuard>
      </Route>
      <Route path="/admin/avaliacoes">
        <AdminRouteGuard>
          <AdminLayout>
            <AdminAvaliacoes />
          </AdminLayout>
        </AdminRouteGuard>
      </Route>
      <Route path="/admin/faq">
        <AdminRouteGuard>
          <AdminLayout>
            <AdminFaq />
          </AdminLayout>
        </AdminRouteGuard>
      </Route>
      <Route path="/admin/lembretes">
        <AdminRouteGuard>
          <AdminLayout>
            <AdminLembretes />
          </AdminLayout>
        </AdminRouteGuard>
      </Route>

      {/* Patient Routes - can be protected similarly if needed */}
      <Route path="/patient/login" component={PatientLogin} />
      <Route path="/patient/dashboard" component={PatientDashboard} />

      {/* 404 */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [queryClient] = useState(() => new QueryClient());
  const [trpcClient] = useState(() =>
    trpc.createClient({
      links: [
        httpBatchLink({
          url: "/api/trpc",
          transformer: superjson,
        }),
      ],
    })
  );

  return (
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <ErrorBoundary>
            <ThemeProvider defaultTheme="light">
              <TooltipProvider>
                <Toaster />
                <Router />
              </TooltipProvider>
            </ThemeProvider>
          </ErrorBoundary>
        </AuthProvider>
      </QueryClientProvider>
    </trpc.Provider>
  );
}

export default App;
