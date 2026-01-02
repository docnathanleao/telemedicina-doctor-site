import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Calendar,
  Stethoscope,
  BookOpen,
  HelpCircle,
  Menu,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState } from "react";

const DOCTOR_NAME = "Dr. Nathan L. G. Leão";

interface NavigationProps {
  className?: string;
}

export default function Navigation({ className = "" }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border/50 ${className}`}
    >
      <div className="container flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Stethoscope className="w-5 h-5 text-white" />
          </div>
          <span className="font-serif text-xl font-semibold text-foreground hidden sm:inline">
            {DOCTOR_NAME}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          <Link
            href="/"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Início
          </Link>
          <Link
            href="/agendar"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Agendar Consulta
          </Link>
          <Link
            href="/blog"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Blog
          </Link>
          <a
            href="#faq"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            FAQ
          </a>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {/* Mobile Menu */}
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="w-5 h-5" />
                <span className="sr-only">Abrir menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px]">
              <SheetHeader>
                <SheetTitle className="text-left font-serif">
                  {DOCTOR_NAME}
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-6 mt-8">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-medium text-foreground hover:text-primary transition-colors flex items-center gap-3 py-2"
                >
                  <Stethoscope className="w-5 h-5" />
                  Início
                </Link>
                <Link
                  href="/agendar"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-medium text-foreground hover:text-primary transition-colors flex items-center gap-3 py-2"
                >
                  <Calendar className="w-5 h-5" />
                  Agendar Consulta
                </Link>
                <Link
                  href="/blog"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-medium text-foreground hover:text-primary transition-colors flex items-center gap-3 py-2"
                >
                  <BookOpen className="w-5 h-5" />
                  Blog
                </Link>
                <a
                  href="#faq"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-lg font-medium text-foreground hover:text-primary transition-colors flex items-center gap-3 py-2"
                >
                  <HelpCircle className="w-5 h-5" />
                  FAQ
                </a>
                <div className="pt-6 border-t border-border">
                  <Link
                    href="/agendar"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Button className="w-full gradient-primary text-white border-0 shadow-lg shadow-primary/25">
                      <Calendar className="w-4 h-4 mr-2" />
                      Agendar Consulta
                    </Button>
                  </Link>
                </div>
              </nav>
            </SheetContent>
          </Sheet>

          {/* Desktop CTA Button */}
          <Link href="/agendar" className="hidden md:block">
            <Button className="gradient-primary text-white border-0 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
              Agendar Consulta
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
