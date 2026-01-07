import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";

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
      {/* Public routes */}
      <Route path="/" component={Home} />
      <Route path="/agendar" component={Agendar} />
      <Route path="/blog" component={Blog} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/avaliar/:appointmentId" component={Avaliar} />

      {/* Admin routes */}
      <Route path="/admin">
        <AdminLayout>
          <AdminDashboard />
        </AdminLayout>
      </Route>
      <Route path="/admin/consultas">
        <AdminLayout>
          <AdminConsultas />
        </AdminLayout>
      </Route>
      <Route path="/admin/pacientes">
        <AdminLayout>
          <AdminPacientes />
        </AdminLayout>
      </Route>
      <Route path="/admin/blog">
        <AdminLayout>
          <AdminBlog />
        </AdminLayout>
      </Route>
      <Route path="/admin/disponibilidade">
        <AdminLayout>
          <AdminDisponibilidade />
        </AdminLayout>
      </Route>
      <Route path="/admin/avaliacoes">
        <AdminLayout>
          <AdminAvaliacoes />
        </AdminLayout>
      </Route>
      <Route path="/admin/faq">
        <AdminLayout>
          <AdminFaq />
        </AdminLayout>
      </Route>
      <Route path="/admin/lembretes">
        <AdminLayout>
          <AdminLembretes />
        </AdminLayout>
      </Route>

      {/* Patient Routes */}
      <Route path="/patient/login" component={PatientLogin} />
      <Route path="/patient/dashboard" component={PatientDashboard} />

      {/* Admin Login */}
      <Route path="/admin/login" component={AdminLogin} />

      {/* 404 */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
