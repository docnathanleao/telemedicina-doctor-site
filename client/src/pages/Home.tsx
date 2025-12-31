import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "wouter";
import { 
  Calendar, 
  Video, 
  FileText, 
  Shield, 
  Clock, 
  Heart,
  ArrowRight,
  CheckCircle2,
  Stethoscope,
  BookOpen
} from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Home() {
  const { data: posts } = trpc.blog.getPublished.useQuery();
  const recentPosts = posts?.slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border/50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-xl font-semibold text-foreground">Dr. Consulta</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Início
            </Link>
            <Link href="/agendar" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Agendar Consulta
            </Link>
            <Link href="/blog" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Blog
            </Link>
          </div>
          
          <div className="flex items-center gap-3">
            <Link href="/agendar">
              <Button className="gradient-primary text-white border-0 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
                Agendar Consulta
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
        
        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Video className="w-4 h-4" />
              Telemedicina de Qualidade
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6 leading-tight">
              Cuidado médico{" "}
              <span className="text-gradient">personalizado</span>
              {" "}no conforto da sua casa
            </h1>
            
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Consultas médicas online com segurança, praticidade e o mesmo cuidado 
              de um atendimento presencial. Agende sua consulta em poucos minutos.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/agendar">
                <Button size="lg" className="gradient-primary text-white border-0 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all px-8">
                  Agendar Consulta
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/blog">
                <Button size="lg" variant="outline" className="px-8">
                  <BookOpen className="w-4 h-4 mr-2" />
                  Ler Artigos
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-secondary/30">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Por que escolher a telemedicina?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Oferecemos uma experiência completa de atendimento médico online, 
              com todas as vantagens da tecnologia e a qualidade do cuidado presencial.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Calendar,
                title: "Agendamento Fácil",
                description: "Escolha o melhor horário para você e agende sua consulta em poucos cliques."
              },
              {
                icon: Video,
                title: "Consulta por Vídeo",
                description: "Atendimento face a face através de videochamada segura e de alta qualidade."
              },
              {
                icon: FileText,
                title: "TCLE Digital",
                description: "Termo de consentimento assinado digitalmente com total segurança jurídica."
              },
              {
                icon: Shield,
                title: "Dados Protegidos",
                description: "Seus dados e documentos médicos são armazenados com criptografia de ponta."
              },
              {
                icon: Clock,
                title: "Sem Espera",
                description: "Evite filas e deslocamentos. Seja atendido no horário marcado."
              },
              {
                icon: Heart,
                title: "Cuidado Humanizado",
                description: "Atendimento personalizado com toda atenção que você merece."
              }
            ].map((feature, index) => (
              <Card key={index} className="border-0 elegant-shadow bg-card hover:shadow-xl transition-all duration-300 group">
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground text-sm">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Como funciona?
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Em apenas 4 passos simples, você agenda e realiza sua consulta médica online.
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Preencha seus dados", description: "Informe seus dados pessoais de forma rápida e segura." },
              { step: "02", title: "Escolha o horário", description: "Selecione a data e horário mais conveniente para você." },
              { step: "03", title: "Assine o TCLE", description: "Assine digitalmente o termo de consentimento." },
              { step: "04", title: "Realize a consulta", description: "Receba o link e participe da videochamada no horário marcado." }
            ].map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 rounded-2xl gradient-primary text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/25">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm">{item.description}</p>
              </div>
            ))}
          </div>
          
          <div className="text-center mt-12">
            <Link href="/agendar">
              <Button size="lg" className="gradient-primary text-white border-0 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all px-8">
                Começar Agora
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Blog Preview */}
      {recentPosts.length > 0 && (
        <section className="py-20 bg-secondary/30">
          <div className="container">
            <div className="flex items-center justify-between mb-12">
              <div>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-2">
                  Artigos Recentes
                </h2>
                <p className="text-muted-foreground">
                  Informações e dicas de saúde para você
                </p>
              </div>
              <Link href="/blog">
                <Button variant="outline">
                  Ver Todos
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6">
              {recentPosts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`}>
                  <Card className="border-0 elegant-shadow bg-card hover:shadow-xl transition-all duration-300 cursor-pointer h-full">
                    {post.coverImage && (
                      <div className="aspect-video overflow-hidden rounded-t-lg">
                        <img 
                          src={post.coverImage} 
                          alt={post.title}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <CardContent className="p-6">
                      {post.category && (
                        <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">
                          {post.category}
                        </span>
                      )}
                      <h3 className="text-lg font-semibold text-foreground mt-3 mb-2 line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-muted-foreground text-sm line-clamp-2">
                        {post.excerpt}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-20">
        <div className="container">
          <div className="relative overflow-hidden rounded-3xl gradient-primary p-12 md:p-16 text-center">
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIxLTEuNzktNC00LTRzLTQgMS43OS00IDQgMS43OSA0IDQgNCA0LTEuNzkgNC00eiIvPjwvZz48L2c+PC9zdmc+')] opacity-30" />
            
            <div className="relative">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-4">
                Pronto para cuidar da sua saúde?
              </h2>
              <p className="text-white/80 max-w-2xl mx-auto mb-8">
                Agende sua consulta agora mesmo e receba atendimento médico de qualidade 
                sem sair de casa.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/agendar">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 shadow-lg px-8">
                    Agendar Consulta
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
              
              <div className="flex items-center justify-center gap-8 mt-8 text-white/80 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Atendimento humanizado</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Dados protegidos</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Sem filas</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-border">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <Stethoscope className="w-4 h-4 text-white" />
              </div>
              <span className="font-serif text-lg font-semibold text-foreground">Dr. Consulta</span>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground transition-colors">Início</Link>
              <Link href="/agendar" className="hover:text-foreground transition-colors">Agendar</Link>
              <Link href="/blog" className="hover:text-foreground transition-colors">Blog</Link>
            </div>
            
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Dr. Consulta. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
