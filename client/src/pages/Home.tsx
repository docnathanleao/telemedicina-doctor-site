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
  BookOpen,
  Star,
  ChevronDown,
  MessageSquare,
  HelpCircle
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const DOCTOR_NAME = "Dr. Nathan L. G. Leão";

export default function Home() {
  const { data: posts } = trpc.blog.getPublished.useQuery();
  const { data: faqs } = trpc.faq.getActive.useQuery();
  const { data: reviews } = trpc.review.getApproved.useQuery();
  const { data: reviewStats } = trpc.review.getStats.useQuery();
  
  const recentPosts = posts?.slice(0, 3) || [];
  const displayedReviews = reviews?.slice(0, 6) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border/50">
        <div className="container flex items-center justify-between h-16 px-4">
          <Link href="/" className="flex items-center gap-2 min-w-0 flex-shrink">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif font-semibold text-foreground text-sm md:text-base whitespace-nowrap hidden sm:block">{DOCTOR_NAME}</span>
          </Link>
          
          <div className="hidden lg:flex items-center gap-6 xl:gap-8">
            <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Início
            </Link>
            <Link href="/agendar" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Agendar Consulta
            </Link>
            <Link href="/blog" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              Blog
            </Link>
            <a href="#faq" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              FAQ
            </a>
          </div>
          
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Link href="/patient/login">
              <Button size="sm" variant="outline" className="border-primary/30 text-primary hover:bg-primary/10 text-xs sm:text-sm px-2 sm:px-3">
                <span className="hidden md:inline">Login Paciente</span>
                <span className="md:hidden">Paciente</span>
              </Button>
            </Link>
            <Link href="/admin/login">
              <Button size="sm" variant="ghost" className="text-muted-foreground hover:text-foreground text-xs sm:text-sm px-2 sm:px-3">
                Admin
              </Button>
            </Link>
            <Link href="/agendar">
              <Button size="sm" className="gradient-primary text-white border-0 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all text-xs sm:text-sm px-2 sm:px-3">
                <span className="hidden md:inline">Agendar Consulta</span>
                <span className="md:hidden">Agendar</span>
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-24 pb-16 sm:pt-32 sm:pb-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-accent/10 rounded-full blur-3xl" />
        
        <div className="container relative">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Video className="w-4 h-4" />
              Telemedicina de Qualidade
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-serif font-bold text-foreground mb-6 leading-tight">
              Cuidado médico{" "}
              <span className="text-gradient">personalizado</span>
              {" "}no conforto da sua casa
            </h1>
            
            <p className="text-base sm:text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Consultas médicas online com segurança, praticidade e o mesmo cuidado 
              de um atendimento presencial. Agende sua consulta em poucos minutos.
            </p>
            
            {/* Rating Badge */}
            {reviewStats && reviewStats.approvedReviews > 0 && (
              <div className="flex items-center justify-center gap-2 mb-8">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star 
                      key={star} 
                      className={`w-5 h-5 ${star <= Math.round(reviewStats.averageRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                    />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground">
                  {reviewStats.averageRating.toFixed(1)} ({reviewStats.approvedReviews} avaliações)
                </span>
              </div>
            )}
            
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

      {/* About Doctor Section */}
      <section className="py-20 px-4">
        <div className="container">
          <div className="max-w-5xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              {/* Doctor Photo */}
              <div className="order-2 md:order-1">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl transform rotate-3"></div>
                  <div className="relative bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-8 flex items-center justify-center aspect-square">
                    <div className="w-full h-full rounded-xl bg-white/50 backdrop-blur-sm flex items-center justify-center">
                      <Stethoscope className="w-32 h-32 text-primary/30" />
                      <div className="absolute bottom-4 left-4 right-4 text-center">
                        <p className="text-sm text-muted-foreground bg-white/80 backdrop-blur-sm rounded-lg py-2 px-4">
                          Adicione sua foto profissional aqui
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Doctor Info */}
              <div className="order-1 md:order-2 space-y-6">
                <div>
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                    <Heart className="w-4 h-4" />
                    Conheça seu médico
                  </div>
                  <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
                    {DOCTOR_NAME}
                  </h2>
                  <p className="text-lg text-primary font-medium mb-2">
                    Médico Generalista
                  </p>
                  <p className="text-muted-foreground mb-4">
                    CRM-GO 39311
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <BookOpen className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Formação</h3>
                      <p className="text-muted-foreground">
                        Universidade Federal de Goiás (UFG)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Heart className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Abordagem Médica</h3>
                      <p className="text-muted-foreground">
                        Minha abordagem é focada em considerar as diversidades, possibilidades 
                        financeiras e emocionais dos pacientes para um cuidado adequado e humanizado.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-4">
                  <Link href="/agendar">
                    <Button className="gradient-primary text-white border-0 shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all">
                      Agendar Consulta
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </Link>
                </div>
              </div>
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

      {/* Reviews Section */}
      {displayedReviews.length > 0 && (
        <section className="py-20 bg-secondary/30">
          <div className="container">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                <Star className="w-4 h-4" />
                Avaliações dos Pacientes
              </div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
                O que nossos pacientes dizem
              </h2>
              {reviewStats && reviewStats.approvedReviews > 0 && (
                <div className="flex items-center justify-center gap-3">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star 
                        key={star} 
                        className={`w-6 h-6 ${star <= Math.round(reviewStats.averageRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                      />
                    ))}
                  </div>
                  <span className="text-lg font-semibold text-foreground">
                    {reviewStats.averageRating.toFixed(1)}
                  </span>
                  <span className="text-muted-foreground">
                    baseado em {reviewStats.approvedReviews} avaliações
                  </span>
                </div>
              )}
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedReviews.map((review) => (
                <Card key={review.id} className="border-0 elegant-shadow bg-card">
                  <CardContent className="p-6">
                    <div className="flex items-center gap-1 mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          className={`w-5 h-5 ${star <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                        />
                      ))}
                    </div>
                    {review.comment && (
                      <p className="text-muted-foreground mb-4 italic">
                        "{review.comment}"
                      </p>
                    )}
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <MessageSquare className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">Paciente Verificado</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog Preview */}
      {recentPosts.length > 0 && (
        <section className="py-20">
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

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-secondary/30">
        <div className="container">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
              <HelpCircle className="w-4 h-4" />
              Perguntas Frequentes
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Tire suas dúvidas
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Encontre respostas para as perguntas mais comuns sobre nosso serviço de telemedicina.
            </p>
          </div>
          
          <div className="max-w-3xl mx-auto">
            {faqs && faqs.length > 0 ? (
              <Accordion type="single" collapsible className="space-y-4">
                {faqs.map((faq) => (
                  <AccordionItem 
                    key={faq.id} 
                    value={`faq-${faq.id}`}
                    className="border-0 elegant-shadow bg-card rounded-xl px-6 data-[state=open]:shadow-lg transition-all"
                  >
                    <AccordionTrigger className="text-left font-medium text-foreground hover:no-underline py-5">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-5">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <Accordion type="single" collapsible className="space-y-4">
                {[
                  {
                    question: "Como funciona a consulta por telemedicina?",
                    answer: "A consulta por telemedicina funciona através de uma videochamada segura. Após agendar, você receberá um link para acessar a sala virtual no horário marcado. A consulta é realizada da mesma forma que uma consulta presencial, com anamnese, orientações e, se necessário, prescrição de medicamentos."
                  },
                  {
                    question: "A consulta online tem a mesma validade de uma presencial?",
                    answer: "Sim! A telemedicina é regulamentada pelo Conselho Federal de Medicina (CFM) e as consultas online têm a mesma validade legal que as presenciais. Receitas e atestados podem ser emitidos digitalmente com assinatura eletrônica."
                  },
                  {
                    question: "O que é o TCLE e por que preciso assinar?",
                    answer: "O TCLE (Termo de Consentimento Livre e Esclarecido) é um documento obrigatório que garante que você está ciente e concorda com a realização da consulta por telemedicina. É uma exigência legal para sua proteção e do profissional de saúde."
                  },
                  {
                    question: "Como recebo o link da consulta?",
                    answer: "Após confirmar o agendamento, você receberá o link da videochamada por WhatsApp e/ou e-mail. No dia da consulta, também enviaremos um lembrete com o link para acesso."
                  },
                  {
                    question: "Posso enviar exames antes da consulta?",
                    answer: "Sim! Você pode fazer upload de exames e documentos médicos durante o agendamento ou enviá-los posteriormente. Isso ajuda o médico a ter uma visão mais completa do seu caso."
                  },
                  {
                    question: "Como faço para cancelar ou remarcar uma consulta?",
                    answer: "Para cancelar ou remarcar sua consulta, entre em contato conosco com pelo menos 24 horas de antecedência. Você pode fazer isso através do WhatsApp ou e-mail informados na confirmação do agendamento."
                  }
                ].map((faq, index) => (
                  <AccordionItem 
                    key={index} 
                    value={`faq-${index}`}
                    className="border-0 elegant-shadow bg-card rounded-xl px-6 data-[state=open]:shadow-lg transition-all"
                  >
                    <AccordionTrigger className="text-left font-medium text-foreground hover:no-underline py-5">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-muted-foreground pb-5">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </div>
        </div>
      </section>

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
              
              <div className="flex items-center justify-center gap-8 mt-8 text-white/80 text-sm flex-wrap">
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
              <span className="font-serif text-lg font-semibold text-foreground">{DOCTOR_NAME}</span>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground transition-colors">Início</Link>
              <Link href="/agendar" className="hover:text-foreground transition-colors">Agendar</Link>
              <Link href="/blog" className="hover:text-foreground transition-colors">Blog</Link>
              <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
            </div>
            
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} {DOCTOR_NAME}. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
