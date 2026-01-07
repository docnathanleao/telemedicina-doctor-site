import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link, useLocation } from "wouter";
import {
  Stethoscope,
  LogOut,
  Calendar,
  Clock,
  FileText,
  Download,
  Video,
  User,
  Mail,
  Phone,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  FileUp,
  Trash2,
  Loader2,
  Star,
  MessageSquare,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";

interface PatientSession {
  id: number;
  name: string;
  email: string;
  phone: string;
}

interface Appointment {
  id: number;
  appointmentDate: Date;
  appointmentTime: string;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  meetingLink?: string;
}

interface MedicalDocument {
  id: number;
  fileName: string;
  fileUrl: string;
  documentType: string;
  createdAt: Date;
}

export default function PatientDashboard() {
  const [, setLocation] = useLocation();
  const [patient, setPatient] = useState<PatientSession | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [documents, setDocuments] = useState<MedicalDocument[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Feedback states
  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<number | null>(null);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState("");

  // Load patient data from sessionStorage on mount
  useEffect(() => {
    const storedPatient = sessionStorage.getItem("patient");
    if (storedPatient) {
      try {
        const patientData = JSON.parse(storedPatient);
        setPatient(patientData);
      } catch (error) {
        console.error("Error parsing patient data:", error);
        setLocation("/patient/login");
      }
    } else {
      setLocation("/patient/login");
    }
  }, [setLocation]);

  const uploadDocument = trpc.document.upload.useMutation({
    onSuccess: (response) => {
      // Adicionar o documento à lista (sem os campos completos, apenas o que retorna)
      const newDoc: MedicalDocument = {
        id: response.id,
        fileName: "",
        fileUrl: response.fileUrl,
        documentType: "other",
        createdAt: new Date(),
      };
      setDocuments([...documents, newDoc]);
      toast.success("Documento enviado com sucesso!");
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    },
    onError: (error) => {
      toast.error("Erro ao enviar documento");
      setIsUploading(false);
    },
  });

  const deleteDocument = trpc.document.delete.useMutation({
    onSuccess: () => {
      // A resposta é { success: true }, não deletedId
      toast.success("Documento deletado com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao deletar documento");
    },
  });

  const submitFeedback = trpc.review.create.useMutation({
    onSuccess: () => {
      toast.success("Avaliação enviada com sucesso! Obrigado pelo seu feedback.");
      setFeedbackDialogOpen(false);
      setFeedbackRating(0);
      setFeedbackComment("");
      setSelectedAppointmentId(null);
    },
    onError: () => {
      toast.error("Erro ao enviar avaliação. Tente novamente.");
    },
  });

  const handleOpenFeedbackDialog = (appointmentId: number) => {
    setSelectedAppointmentId(appointmentId);
    setFeedbackDialogOpen(true);
  };

  const handleSubmitFeedback = () => {
    if (!selectedAppointmentId || !patient) {
      toast.error("Erro ao identificar a consulta");
      return;
    }

    if (feedbackRating === 0) {
      toast.error("Por favor, selecione uma avaliação de 1 a 5 estrelas");
      return;
    }

    submitFeedback.mutate({
      patientId: patient.id,
      appointmentId: selectedAppointmentId,
      rating: feedbackRating,
      comment: feedbackComment || undefined,
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de arquivo
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/jpg",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error(
        "Tipo de arquivo não permitido. Use PDF, imagens ou documentos Word."
      );
      return;
    }

    // Validar tamanho (máximo 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Arquivo muito grande. Máximo 10MB.");
      return;
    }

    setIsUploading(true);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64 = event.target?.result as string;
        uploadDocument.mutate({
          fileName: file.name,
          fileData: base64,
          documentType: "other",
          mimeType: file.type,
          patientId: patient?.id || 0,
        });
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("Erro ao processar arquivo");
      setIsUploading(false);
    }
  };

  if (!patient) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="border-0 elegant-shadow max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-orange-500 mx-auto mb-4" />
            <h2 className="text-lg font-semibold text-foreground mb-2">
              Sessão Expirada
            </h2>
            <p className="text-muted-foreground mb-6">
              Sua sessão expirou. Por favor, faça login novamente.
            </p>
            <Link href="/patient/login">
              <Button className="w-full gradient-primary text-white border-0">
                Fazer Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const upcomingAppointments = appointments.filter(
    (a) => a.status === "confirmed"
  );
  const pastAppointments = appointments.filter((a) => a.status === "completed");

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border/50 bg-white/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-xl font-semibold text-foreground">
              Meu Atendimento
            </span>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              sessionStorage.removeItem("patient");
              setLocation("/patient/login");
              toast.success("Desconectado com sucesso");
            }}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sair
          </Button>
        </div>
      </nav>

      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-foreground mb-2">
            Bem-vindo, {patient.name}!
          </h1>
          <p className="text-muted-foreground">
            Gerencie suas consultas, documentos e atendimentos
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Patient Info Card */}
          <Card className="border-0 elegant-shadow">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                Informações Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  Email
                </p>
                <p className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Mail className="w-4 h-4 text-primary" />
                  {patient.email}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wide">
                  Telefone
                </p>
                <p className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Phone className="w-4 h-4 text-primary" />
                  {patient.phone}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card className="border-0 elegant-shadow">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Próximas Consultas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary mb-2">
                {upcomingAppointments.length}
              </p>
              <p className="text-sm text-muted-foreground">
                {upcomingAppointments.length === 1
                  ? "1 consulta agendada"
                  : `${upcomingAppointments.length} consultas agendadas`}
              </p>
            </CardContent>
          </Card>

          {/* Documents Card */}
          <Card className="border-0 elegant-shadow">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="w-5 h-5 text-primary" />
                Documentos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary mb-2">
                {documents.length}
              </p>
              <p className="text-sm text-muted-foreground">
                {documents.length === 1
                  ? "1 documento armazenado"
                  : `${documents.length} documentos armazenados`}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Appointments */}
        <Card className="border-0 elegant-shadow mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Próximas Consultas
            </CardTitle>
            <CardDescription>Suas consultas confirmadas</CardDescription>
          </CardHeader>
          <CardContent>
            {upcomingAppointments.length > 0 ? (
              <div className="space-y-4">
                {upcomingAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="p-4 rounded-lg border border-border bg-card hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Badge
                            variant="default"
                            className="bg-blue-100 text-blue-700"
                          >
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Confirmada
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="flex items-center gap-1 text-primary font-medium">
                            <Calendar className="w-4 h-4" />
                            {format(
                              new Date(appointment.appointmentDate),
                              "dd 'de' MMMM",
                              { locale: ptBR }
                            )}
                          </span>
                          <span className="flex items-center gap-1 text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            {appointment.appointmentTime}
                          </span>
                        </div>
                      </div>
                      {appointment.meetingLink && (
                        <a
                          href={appointment.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <Button
                            size="sm"
                            className="gradient-primary text-white border-0"
                          >
                            <Video className="w-4 h-4 mr-2" />
                            Entrar na Consulta
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">
                  Você não tem consultas confirmadas no momento.
                </p>
                <Link href="/agendar">
                  <Button className="gradient-primary text-white border-0">
                    Agendar Consulta
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Documents */}
        <Card className="border-0 elegant-shadow mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Meus Documentos
                </CardTitle>
                <CardDescription>
                  Exames, prescrições e relatórios médicos
                </CardDescription>
              </div>
              <Button
                size="sm"
                className="gradient-primary text-white border-0"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <FileUp className="w-4 h-4 mr-2" />
                    Upload
                  </>
                )}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileUpload}
                disabled={isUploading}
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
            </div>
          </CardHeader>
          <CardContent>
            {documents.length > 0 ? (
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 rounded-lg border border-border bg-card hover:shadow-md transition-shadow flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-foreground truncate">
                          {doc.fileName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(
                            new Date(doc.createdAt),
                            "dd 'de' MMMM 'de' yyyy",
                            { locale: ptBR }
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                      <a href={doc.fileUrl} download>
                        <Button size="sm" variant="ghost">
                          <Download className="w-4 h-4" />
                        </Button>
                      </a>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          if (
                            window.confirm(
                              "Tem certeza que deseja deletar este documento?"
                            )
                          ) {
                            deleteDocument.mutate({ id: doc.id });
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
                <p className="text-muted-foreground mb-4">
                  Nenhum documento enviado ainda.
                </p>
                <p className="text-xs text-muted-foreground mb-4">
                  Envie exames, prescrições e outros documentos médicos para
                  facilitar sua consulta.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Past Appointments */}
        {pastAppointments.length > 0 && (
          <Card className="border-0 elegant-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-primary" />
                Consultas Realizadas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pastAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="p-4 rounded-lg border border-border bg-muted/50"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                        <div>
                          <p className="text-sm font-medium text-foreground">
                            {format(
                              new Date(appointment.appointmentDate),
                              "dd 'de' MMMM 'de' yyyy",
                              { locale: ptBR }
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {appointment.appointmentTime}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-green-50">
                          Concluída
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenFeedbackDialog(appointment.id)}
                          className="text-primary hover:bg-primary/10"
                        >
                          <Star className="w-4 h-4 mr-1" />
                          Avaliar
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Feedback Dialog */}
      <Dialog open={feedbackDialogOpen} onOpenChange={setFeedbackDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Star className="w-5 h-5 text-primary" />
              Avaliar Atendimento
            </DialogTitle>
            <DialogDescription>
              Sua opinião é muito importante para melhorarmos nossos serviços
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {/* Star Rating */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Como você avalia o atendimento?
              </label>
              <div className="flex gap-2 justify-center py-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setFeedbackRating(star)}
                    className="transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= feedbackRating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-center text-sm text-muted-foreground">
                {feedbackRating === 0 && "Clique nas estrelas para avaliar"}
                {feedbackRating === 1 && "Muito insatisfeito"}
                {feedbackRating === 2 && "Insatisfeito"}
                {feedbackRating === 3 && "Regular"}
                {feedbackRating === 4 && "Satisfeito"}
                {feedbackRating === 5 && "Muito satisfeito"}
              </p>
            </div>

            {/* Comment */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Comentário (opcional)
              </label>
              <Textarea
                placeholder="Compartilhe sua experiência..."
                value={feedbackComment}
                onChange={(e) => setFeedbackComment(e.target.value)}
                rows={4}
                className="resize-none"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setFeedbackDialogOpen(false);
                setFeedbackRating(0);
                setFeedbackComment("");
              }}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSubmitFeedback}
              disabled={feedbackRating === 0 || submitFeedback.isPending}
              className="flex-1 gradient-primary text-white border-0"
            >
              {submitFeedback.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Enviar Avaliação
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
