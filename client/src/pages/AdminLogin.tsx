import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { Stethoscope, LogIn, LogOut, LayoutDashboard, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { auth } from "../../services/firebase"; // Correct path to firebase.ts
import { useAuth } from "../../hooks/useAuth"; // Correct path to useAuth.tsx

// A simple SVG for the Google icon
const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    role="img"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <title>Google</title>
    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.62 1.9-5.62 1.9-4.76 0-8.64-3.89-8.64-8.64s3.88-8.64 8.64-8.64c2.73 0 4.38 1.02 5.36 1.95L19.98 5.6C18.03 3.8 15.66 2.4 12.48 2.4c-6.63 0-12 5.37-12 12s5.37 12 12 12c6.94 0 11.7-4.93 11.7-11.7 0-.79-.07-1.54-.18-2.28H12.48z" />
  </svg>
);

export default function AdminLogin() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast.success("Login bem-sucedido!");
      setLocation("/admin");
    } catch (error) {
      console.error("Erro no login com Google:", error);
      toast.error("Falha ao fazer login com Google.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Logout realizado com sucesso!");
      setLocation("/");
    } catch (error) {
      console.error("Erro no logout:", error);
      toast.error("Falha ao fazer logout.");
    }
  };

  // Loading state while Firebase auth is initializing
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  // User is logged in
  if (user) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md text-center shadow-lg">
          <CardHeader>
            <CardTitle className="text-2xl font-serif">Você já está conectado</CardTitle>
            <CardDescription>Bem-vindo de volta!</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">Logado como: <span className="font-medium text-foreground">{user.email}</span></p>
            <div className="flex flex-col sm:flex-row gap-2">
              <Button className="w-full" asChild>
                <Link href="/admin">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Ir para o Painel
                </Link>
              </Button>
              <Button variant="outline" className="w-full" onClick={handleLogout}>
                <LogOut className="mr-2 h-4 w-4" />
                Fazer Logout
              </Button>
            </div>
          </CardContent>
        </Card>
         <Button variant="link" className="mt-4" asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Voltar para a Página Inicial
            </Link>
          </Button>
      </div>
    );
  }

  // User is not logged in
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 flex flex-col">
      <nav className="border-b border-border/50 bg-white/50 backdrop-blur-sm">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-xl font-semibold text-foreground">
              Dr. Nathan L. G. Leão
            </span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm">
              Voltar ao Início
            </Button>
          </Link>
        </div>
      </nav>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <Card className="border-0 elegant-shadow">
            <CardHeader className="space-y-2 text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center">
                  <LogIn className="w-8 h-8 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl font-serif">
                Painel Administrativo
              </CardTitle>
              <CardDescription>
                Acesso exclusivo para administradores
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col items-center justify-center">
              <Button 
                className="w-full mt-4 bg-white text-black border border-gray-300 hover:bg-gray-100" 
                onClick={handleGoogleLogin}
              >
                <GoogleIcon className="w-5 h-5 mr-3 fill-current" />
                Entrar com Google
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
