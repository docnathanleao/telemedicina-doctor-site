import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import {
  Search,
  Calendar,
  Clock,
  User,
  Phone,
  Mail,
  FileText,
  Video,
  MessageCircle,
  CheckCircle2,
  XCircle,
  Eye,
  Filter,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

type StatusFilter = "all" | "pending" | "confirmed" | "completed" | "cancelled";

export default function AdminConsultas() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedAppointment, setSelectedAppointment] = useState<number | null>(
    null
  );

  const utils = trpc.useUtils();
  const { data: appointments, isLoading } = trpc.appointment.getAll.useQuery();
  const updateStatus = trpc.appointment.updateStatus.useMutation({
    onSuccess: () => {
      utils.appointment.getAll.invalidate();
      toast.success("Status atualizado com sucesso!");
    },
  });
  const markWhatsappSent = trpc.appointment.markWhatsappSent.useMutation({
    onSuccess: () => {
      utils.appointment.getAll.invalidate();
      toast.success("Marcado como enviado!");
    },
  });
  const deleteAppointment = trpc.appointment.delete.useMutation({
    onSuccess: () => {
      utils.appointment.getAll.invalidate();
      toast.success("Consulta deletada com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao deletar consulta");
    },
  });

  const { data: appointmentDetails } = trpc.appointment.getById.useQuery(
    { id: selectedAppointment! },
    { enabled: !!selectedAppointment }
  );
  const { data: tcle } = trpc.tcle.getByAppointment.useQuery(
    { appointmentId: selectedAppointment! },
    { enabled: !!selectedAppointment }
  );
  const { data: documents } = trpc.document.getByAppointment.useQuery(
    { appointmentId: selectedAppointment! },
    { enabled: !!selectedAppointment }
  );

  const filteredAppointments =
    appointments?.filter(({ appointment, patient }) => {
      const matchesSearch =
        !searchTerm ||
        patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (patient.cpf && patient.cpf.includes(searchTerm));
      const matchesStatus =
        statusFilter === "all" || appointment.status === statusFilter;
      return matchesSearch && matchesStatus;
    }) || [];

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-700",
      confirmed: "bg-blue-100 text-blue-700",
      completed: "bg-blue-100 text-blue-700",
      cancelled: "bg-red-100 text-red-700",
    };
    const labels = {
      pending: "Pendente",
      confirmed: "Confirmada",
      completed: "Realizada",
      cancelled: "Cancelada",
    };
    return (
      <span
        className={`text-xs px-2 py-1 rounded-full ${styles[status as keyof typeof styles]}`}
      >
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const handleSendWhatsApp = (appointment: any, patient: any) => {
    const date = format(new Date(appointment.appointmentDate), "dd/MM/yyyy", {
      locale: ptBR,
    });
    const time = appointment.appointmentTime.slice(0, 5);
    const message = encodeURIComponent(
      `Olá ${patient.name}! 👋\n\n` +
        `Sua consulta está confirmada para *${date}* às *${time}*.\n\n` +
        `📹 Link da videochamada:\n${appointment.meetingLink}\n\n` +
        `Por favor, acesse o link alguns minutos antes do horário marcado.\n\n` +
        `Qualquer dúvida, estou à disposição!`
    );
    const phone = patient.phone.replace(/\D/g, "");
    window.open(`https://wa.me/55${phone}?text=${message}`, "_blank");
    markWhatsappSent.mutate({ id: appointment.id });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Consultas
        </h1>
        <p className="text-muted-foreground">
          Gerencie todas as consultas agendadas
        </p>
      </div>

      {/* Filters */}
      <Card className="border-0 elegant-shadow">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou email..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={v => setStatusFilter(v as StatusFilter)}
            >
              <SelectTrigger className="w-full md:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filtrar por status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="pending">Pendentes</SelectItem>
                <SelectItem value="confirmed">Confirmadas</SelectItem>
                <SelectItem value="completed">Realizadas</SelectItem>
                <SelectItem value="cancelled">Canceladas</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 elegant-shadow">
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Carregando consultas...
            </div>
          ) : filteredAppointments.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Paciente</TableHead>
                    <TableHead>Data/Hora</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>WhatsApp</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAppointments.map(({ appointment, patient }) => (
                    <TableRow key={appointment.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <span className="text-sm font-medium text-primary">
                              {patient.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <p className="font-medium">{patient.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {patient.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {format(
                            new Date(appointment.appointmentDate),
                            "dd/MM/yyyy",
                            { locale: ptBR }
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {appointment.appointmentTime.slice(0, 5)}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(appointment.status)}
                      </TableCell>
                      <TableCell>
                        {appointment.whatsappSent ? (
                          <span className="text-xs text-blue-600 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            Enviado
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Não enviado
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setSelectedAppointment(appointment.id)
                            }
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {appointment.status === "confirmed" && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  handleSendWhatsApp(appointment, patient)
                                }
                                title="Enviar WhatsApp"
                              >
                                <MessageCircle className="w-4 h-4 text-blue-600" />
                              </Button>
                              {appointment.meetingLink && (
                                <a
                                  href={appointment.meetingLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    title="Entrar na sala"
                                  >
                                    <Video className="w-4 h-4 text-primary" />
                                  </Button>
                                </a>
                              )}
                            </>
                          )}
                          {appointment.status === "pending" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                updateStatus.mutate({
                                  id: appointment.id,
                                  status: "confirmed",
                                })
                              }
                              title="Confirmar"
                            >
                              <CheckCircle2 className="w-4 h-4 text-blue-600" />
                            </Button>
                          )}
                          {(appointment.status === "pending" ||
                            appointment.status === "confirmed") && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                updateStatus.mutate({
                                  id: appointment.id,
                                  status: "cancelled",
                                })
                              }
                              title="Cancelar"
                            >
                              <XCircle className="w-4 h-4 text-red-600" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (window.confirm("Tem certeza que deseja deletar esta consulta? Esta ação não pode ser desfeita.")) {
                                deleteAppointment.mutate({ id: appointment.id });
                              }
                            }}
                            title="Deletar"
                          >
                            <XCircle className="w-4 h-4 text-destructive" />
                          </Button>
                          {appointment.status === "confirmed" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                updateStatus.mutate({
                                  id: appointment.id,
                                  status: "completed",
                                })
                              }
                              title="Marcar como realizada"
                            >
                              <CheckCircle2 className="w-4 h-4 text-blue-600" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Nenhuma consulta encontrada</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Appointment Details Dialog */}
      <Dialog
        open={!!selectedAppointment}
        onOpenChange={() => setSelectedAppointment(null)}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-serif">
              Detalhes da Consulta
            </DialogTitle>
          </DialogHeader>

          {appointmentDetails && (
            <div className="space-y-6">
              {/* Patient Info */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Dados do Paciente
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-muted/50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Nome</p>
                    <p className="font-medium">
                      {appointmentDetails.patient.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">CPF</p>
                    <p className="font-medium">
                      {appointmentDetails.patient.cpf}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Mail className="w-3 h-3" /> Email
                    </p>
                    <p className="font-medium">
                      {appointmentDetails.patient.email}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Phone className="w-3 h-3" /> Telefone
                    </p>
                    <p className="font-medium">
                      {appointmentDetails.patient.phone}
                    </p>
                  </div>
                </div>
              </div>

              {/* Appointment Info */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  Dados da Consulta
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-muted/50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">Data</p>
                    <p className="font-medium">
                      {format(
                        new Date(
                          appointmentDetails.appointment.appointmentDate
                        ),
                        "dd 'de' MMMM 'de' yyyy",
                        { locale: ptBR }
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Horário</p>
                    <p className="font-medium">
                      {appointmentDetails.appointment.appointmentTime.slice(
                        0,
                        5
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    {getStatusBadge(appointmentDetails.appointment.status)}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Link da Sala
                    </p>
                    {appointmentDetails.appointment.meetingLink ? (
                      <a
                        href={appointmentDetails.appointment.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-sm"
                      >
                        Acessar videochamada
                      </a>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Não disponível
                      </p>
                    )}
                  </div>
                </div>
                {appointmentDetails.appointment.notes && (
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-1">
                      Observações
                    </p>
                    <p>{appointmentDetails.appointment.notes}</p>
                  </div>
                )}
              </div>

              {/* TCLE */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  TCLE
                </h3>
                {tcle ? (
                  <div className="bg-muted/50 p-4 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">
                      Assinado em{" "}
                      {format(
                        new Date(tcle.signedAt),
                        "dd/MM/yyyy 'às' HH:mm",
                        { locale: ptBR }
                      )}
                    </p>
                    {tcle.signatureData && (
                      <div className="bg-white p-2 rounded border">
                        <img
                          src={tcle.signatureData}
                          alt="Assinatura"
                          className="max-h-20"
                        />
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    TCLE não assinado
                  </p>
                )}
              </div>

              {/* Documents */}
              {documents && documents.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-semibold flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    Documentos
                  </h3>
                  <div className="space-y-2">
                    {documents.map(doc => (
                      <a
                        key={doc.id}
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                      >
                        <FileText className="w-4 h-4 text-primary" />
                        <span className="flex-1">{doc.fileName}</span>
                        <span className="text-xs text-muted-foreground">
                          {doc.documentType}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
