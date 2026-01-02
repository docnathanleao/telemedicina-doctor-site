import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Mail,
  Send,
  Clock,
  CheckCircle2,
  AlertCircle,
  Calendar,
  User,
  RefreshCw,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import AdminLayout from "./AdminLayout";

export default function Lembretes() {
  const utils = trpc.useUtils();

  const {
    data: pendingReminders,
    isLoading,
    refetch,
  } = trpc.emailReminder.getPending.useQuery();

  const sendReminderMutation = trpc.emailReminder.sendReminder.useMutation({
    onSuccess: () => {
      utils.emailReminder.getPending.invalidate();
      toast.success("Lembrete enviado com sucesso!");
    },
    onError: error => {
      toast.error(error.message || "Erro ao enviar lembrete");
    },
  });

  const handleSendReminder = (appointmentId: number) => {
    sendReminderMutation.mutate({ appointmentId });
  };

  const handleSendAll = async () => {
    if (!pendingReminders || pendingReminders.length === 0) return;

    for (const item of pendingReminders) {
      await sendReminderMutation.mutateAsync({
        appointmentId: item.appointment.id,
      });
    }
    toast.success("Todos os lembretes foram enviados!");
  };

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
    });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">
              Lembretes por Email
            </h1>
            <p className="text-muted-foreground">
              Envie lembretes automáticos para consultas de amanhã
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => refetch()}
              disabled={isLoading}
            >
              <RefreshCw
                className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
              />
              Atualizar
            </Button>
            {pendingReminders && pendingReminders.length > 0 && (
              <Button
                onClick={handleSendAll}
                disabled={sendReminderMutation.isPending}
                className="gradient-primary text-white"
              >
                <Send className="w-4 h-4 mr-2" />
                Enviar Todos ({pendingReminders.length})
              </Button>
            )}
          </div>
        </div>

        {/* Info Card */}
        <Card className="border-0 elegant-shadow bg-primary/5">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground mb-1">
                  Como funciona
                </h3>
                <p className="text-sm text-muted-foreground">
                  Os lembretes são enviados automaticamente para pacientes com
                  consultas confirmadas para o dia seguinte. O email inclui a
                  data, horário e link da videochamada. Você também pode enviar
                  manualmente clicando no botão "Enviar".
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending Reminders */}
        <Card className="border-0 elegant-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Consultas para Amanhã
            </CardTitle>
            <CardDescription>
              Pacientes que precisam receber lembrete
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Carregando consultas...
              </div>
            ) : pendingReminders && pendingReminders.length > 0 ? (
              <div className="space-y-4">
                {pendingReminders.map(({ appointment, patient }) => (
                  <div
                    key={appointment.id}
                    className="p-4 rounded-lg border border-border bg-card hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <h3 className="font-medium text-foreground">
                            {patient.name}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {patient.email}
                          </p>
                          <div className="flex items-center gap-3 mt-1 text-sm">
                            <span className="flex items-center gap-1 text-primary">
                              <Calendar className="w-4 h-4" />
                              {formatDate(appointment.appointmentDate)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {appointment.appointmentTime}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {appointment.reminderSent ? (
                          <Badge
                            variant="default"
                            className="bg-blue-100 text-blue-700"
                          >
                            <CheckCircle2 className="w-3 h-3 mr-1" />
                            Enviado
                          </Badge>
                        ) : (
                          <Button
                            size="sm"
                            onClick={() => handleSendReminder(appointment.id)}
                            disabled={sendReminderMutation.isPending}
                            className="gradient-primary text-white"
                          >
                            <Send className="w-4 h-4 mr-1" />
                            Enviar Lembrete
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <CheckCircle2 className="w-12 h-12 text-blue-500 mx-auto mb-4" />
                <h3 className="font-medium text-foreground mb-2">
                  Tudo em dia!
                </h3>
                <p className="text-muted-foreground">
                  Não há consultas pendentes de lembrete para amanhã.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Tips */}
        <Card className="border-0 elegant-shadow">
          <CardHeader>
            <CardTitle className="text-lg">
              Dicas para lembretes eficazes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span>
                  Envie lembretes com 24 horas de antecedência para dar tempo ao
                  paciente se preparar
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span>
                  Verifique se o email do paciente está correto antes de enviar
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span>
                  Confirme que a consulta está com status "Confirmada" para
                  enviar o lembrete
                </span>
              </li>
              <li className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                <span>
                  Lembretes já enviados não serão reenviados automaticamente
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
