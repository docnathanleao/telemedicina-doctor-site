import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Link, useParams, useLocation } from "wouter";
import { Star, Stethoscope, CheckCircle2, ArrowLeft, Send } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const DOCTOR_NAME = "Dr. Nathan L. G. Leão";

export default function Avaliar() {
  const params = useParams<{ appointmentId: string }>();
  const [, setLocation] = useLocation();
  const appointmentId = parseInt(params.appointmentId || "0");
  
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  
  // Check if review already exists
  const { data: existingReview, isLoading: checkingReview } = trpc.review.getByAppointment.useQuery(
    { appointmentId },
    { enabled: appointmentId > 0 }
  );
  
  // Get appointment details - returns { appointment, patient }
  const { data: appointmentData } = trpc.appointment.getById.useQuery(
    { id: appointmentId },
    { enabled: appointmentId > 0 }
  );
  
  const createReview = trpc.review.create.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Avaliação enviada com sucesso!");
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao enviar avaliação");
    }
  });
  
  const handleSubmit = () => {
    if (rating === 0) {
      toast.error("Por favor, selecione uma avaliação");
      return;
    }
    
    if (!appointmentData?.appointment) {
      toast.error("Consulta não encontrada");
      return;
    }
    
    createReview.mutate({
      patientId: appointmentData.appointment.patientId,
      appointmentId,
      rating,
      comment: comment.trim() || undefined,
    });
  };
  
  // Already reviewed
  if (existingReview) {
    return (
      <div className="min-h-screen bg-background">
        <nav className="bg-white/80 backdrop-blur-lg border-b border-border/50">
          <div className="container flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif text-xl font-semibold text-foreground">{DOCTOR_NAME}</span>
            </Link>
          </div>
        </nav>
        
        <div className="container py-20">
          <div className="max-w-lg mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-primary" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-foreground mb-4">
              Avaliação já enviada
            </h1>
            <p className="text-muted-foreground mb-8">
              Você já enviou uma avaliação para esta consulta. Obrigado pelo seu feedback!
            </p>
            <div className="flex items-center justify-center gap-1 mb-8">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  className={`w-8 h-8 ${star <= existingReview.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                />
              ))}
            </div>
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar ao Início
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }
  
  // Success state
  if (submitted) {
    return (
      <div className="min-h-screen bg-background">
        <nav className="bg-white/80 backdrop-blur-lg border-b border-border/50">
          <div className="container flex items-center justify-between h-16">
            <Link href="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                <Stethoscope className="w-5 h-5 text-white" />
              </div>
              <span className="font-serif text-xl font-semibold text-foreground">{DOCTOR_NAME}</span>
            </Link>
          </div>
        </nav>
        
        <div className="container py-20">
          <div className="max-w-lg mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-2xl font-serif font-bold text-foreground mb-4">
              Obrigado pela sua avaliação!
            </h1>
            <p className="text-muted-foreground mb-8">
              Sua opinião é muito importante para continuarmos melhorando nosso atendimento.
            </p>
            <Link href="/">
              <Button className="gradient-primary text-white">
                Voltar ao Início
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-lg border-b border-border/50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-xl font-semibold text-foreground">{DOCTOR_NAME}</span>
          </Link>
        </div>
      </nav>
      
      <div className="container py-12">
        <div className="max-w-lg mx-auto">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
            <ArrowLeft className="w-4 h-4" />
            Voltar ao início
          </Link>
          
          <Card className="border-0 elegant-shadow">
            <CardHeader className="text-center pb-2">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Star className="w-8 h-8 text-primary" />
              </div>
              <CardTitle className="text-2xl font-serif">Avalie sua consulta</CardTitle>
              <CardDescription>
                Sua opinião é muito importante para melhorarmos nosso atendimento
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {/* Star Rating */}
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-3">Como foi sua experiência?</p>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      className="transition-transform hover:scale-110 focus:outline-none"
                    >
                      <Star 
                        className={`w-10 h-10 transition-colors ${
                          star <= (hoveredRating || rating) 
                            ? 'text-yellow-400 fill-yellow-400' 
                            : 'text-gray-300 hover:text-yellow-200'
                        }`} 
                      />
                    </button>
                  ))}
                </div>
                {rating > 0 && (
                  <p className="text-sm text-primary mt-2 font-medium">
                    {rating === 1 && "Muito insatisfeito"}
                    {rating === 2 && "Insatisfeito"}
                    {rating === 3 && "Neutro"}
                    {rating === 4 && "Satisfeito"}
                    {rating === 5 && "Muito satisfeito"}
                  </p>
                )}
              </div>
              
              {/* Comment */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Deixe um comentário (opcional)
                </label>
                <Textarea
                  placeholder="Conte-nos mais sobre sua experiência..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  className="resize-none"
                />
              </div>
              
              {/* Submit Button */}
              <Button 
                onClick={handleSubmit}
                disabled={rating === 0 || createReview.isPending}
                className="w-full gradient-primary text-white"
              >
                {createReview.isPending ? (
                  "Enviando..."
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Enviar Avaliação
                  </>
                )}
              </Button>
              
              <p className="text-xs text-center text-muted-foreground">
                Sua avaliação será revisada antes de ser publicada.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
