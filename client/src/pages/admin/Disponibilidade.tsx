import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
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
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { trpc } from "@/lib/trpc";
import { Plus, Trash2, Clock, CalendarOff, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

const DAYS_OF_WEEK = [
  { value: 0, label: "Domingo" },
  { value: 1, label: "Segunda-feira" },
  { value: 2, label: "Terça-feira" },
  { value: 3, label: "Quarta-feira" },
  { value: 4, label: "Quinta-feira" },
  { value: 5, label: "Sexta-feira" },
  { value: 6, label: "Sábado" },
];

export default function AdminDisponibilidade() {
  const [isAvailabilityDialogOpen, setIsAvailabilityDialogOpen] =
    useState(false);
  const [isBlockedDialogOpen, setIsBlockedDialogOpen] = useState(false);
  const [deleteAvailabilityId, setDeleteAvailabilityId] = useState<
    number | null
  >(null);
  const [deleteBlockedId, setDeleteBlockedId] = useState<number | null>(null);
  const [selectedBlockDate, setSelectedBlockDate] = useState<
    Date | undefined
  >();

  const [availabilityForm, setAvailabilityForm] = useState({
    dayOfWeek: 1,
    startTime: "08:00",
    endTime: "18:00",
  });

  const [blockedForm, setBlockedForm] = useState({
    reason: "",
    isFullDay: true,
    startTime: "08:00",
    endTime: "18:00",
  });

  const utils = trpc.useUtils();
  const { data: availability, isLoading: loadingAvailability } =
    trpc.availability.getAll.useQuery();
  const { data: blockedDates, isLoading: loadingBlocked } =
    trpc.blockedDate.getAll.useQuery();

  const createAvailability = trpc.availability.create.useMutation({
    onSuccess: () => {
      utils.availability.getAll.invalidate();
      setIsAvailabilityDialogOpen(false);
      toast.success("Horário adicionado com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao adicionar horário");
    },
  });

  const updateAvailability = trpc.availability.update.useMutation({
    onSuccess: () => {
      utils.availability.getAll.invalidate();
      toast.success("Horário atualizado!");
    },
  });

  const deleteAvailability = trpc.availability.delete.useMutation({
    onSuccess: () => {
      utils.availability.getAll.invalidate();
      setDeleteAvailabilityId(null);
      toast.success("Horário removido!");
    },
  });

  const createBlockedDate = trpc.blockedDate.create.useMutation({
    onSuccess: () => {
      utils.blockedDate.getAll.invalidate();
      setIsBlockedDialogOpen(false);
      setSelectedBlockDate(undefined);
      setBlockedForm({
        reason: "",
        isFullDay: true,
        startTime: "08:00",
        endTime: "18:00",
      });
      toast.success("Data bloqueada com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao bloquear data");
    },
  });

  const deleteBlockedDate = trpc.blockedDate.delete.useMutation({
    onSuccess: () => {
      utils.blockedDate.getAll.invalidate();
      setDeleteBlockedId(null);
      toast.success("Bloqueio removido!");
    },
  });

  const handleCreateAvailability = () => {
    createAvailability.mutate({
      dayOfWeek: availabilityForm.dayOfWeek,
      startTime: availabilityForm.startTime,
      endTime: availabilityForm.endTime,
    });
  };

  const handleCreateBlockedDate = () => {
    if (!selectedBlockDate) {
      toast.error("Selecione uma data");
      return;
    }

    createBlockedDate.mutate({
      blockedDate: format(selectedBlockDate, "yyyy-MM-dd"),
      reason: blockedForm.reason || undefined,
      isFullDay: blockedForm.isFullDay,
      startTime: blockedForm.isFullDay ? undefined : blockedForm.startTime,
      endTime: blockedForm.isFullDay ? undefined : blockedForm.endTime,
    });
  };

  const groupedAvailability = DAYS_OF_WEEK.map(day => ({
    ...day,
    slots: availability?.filter(a => a.dayOfWeek === day.value) || [],
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Disponibilidade
        </h1>
        <p className="text-muted-foreground">
          Configure seus horários de atendimento
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly Availability */}
        <Card className="border-0 elegant-shadow">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Horários Semanais
              </CardTitle>
              <Button
                size="sm"
                onClick={() => setIsAvailabilityDialogOpen(true)}
                className="gradient-primary text-white border-0"
              >
                <Plus className="w-4 h-4 mr-1" />
                Adicionar
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loadingAvailability ? (
              <div className="text-center py-8 text-muted-foreground">
                Carregando...
              </div>
            ) : (
              <div className="space-y-4">
                {groupedAvailability.map(day => (
                  <div
                    key={day.value}
                    className="border-b border-border pb-4 last:border-0"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{day.label}</span>
                    </div>
                    {day.slots.length > 0 ? (
                      <div className="space-y-2">
                        {day.slots.map(slot => (
                          <div
                            key={slot.id}
                            className="flex items-center justify-between bg-muted/50 p-2 rounded-lg"
                          >
                            <div className="flex items-center gap-4">
                              <span className="text-sm">
                                {slot.startTime.slice(0, 5)} -{" "}
                                {slot.endTime.slice(0, 5)}
                              </span>
                              <Switch
                                checked={slot.isActive}
                                onCheckedChange={checked =>
                                  updateAvailability.mutate({
                                    id: slot.id,
                                    isActive: checked,
                                  })
                                }
                              />
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleteAvailabilityId(slot.id)}
                            >
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        Sem horários definidos
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Blocked Dates */}
        <Card className="border-0 elegant-shadow">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <CalendarOff className="w-5 h-5 text-destructive" />
                Datas Bloqueadas
              </CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsBlockedDialogOpen(true)}
              >
                <Plus className="w-4 h-4 mr-1" />
                Bloquear Data
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loadingBlocked ? (
              <div className="text-center py-8 text-muted-foreground">
                Carregando...
              </div>
            ) : blockedDates && blockedDates.length > 0 ? (
              <div className="space-y-2">
                {blockedDates.map(blocked => (
                  <div
                    key={blocked.id}
                    className="flex items-center justify-between bg-destructive/10 p-3 rounded-lg"
                  >
                    <div>
                      <p className="font-medium">
                        {format(
                          new Date(blocked.blockedDate),
                          "dd 'de' MMMM 'de' yyyy",
                          { locale: ptBR }
                        )}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {blocked.isFullDay
                          ? "Dia inteiro"
                          : `${blocked.startTime?.slice(0, 5)} - ${blocked.endTime?.slice(0, 5)}`}
                        {blocked.reason && ` • ${blocked.reason}`}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteBlockedId(blocked.id)}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <CalendarOff className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhuma data bloqueada</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Availability Dialog */}
      <Dialog
        open={isAvailabilityDialogOpen}
        onOpenChange={setIsAvailabilityDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adicionar Horário</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Dia da Semana</Label>
              <Select
                value={String(availabilityForm.dayOfWeek)}
                onValueChange={v =>
                  setAvailabilityForm(prev => ({
                    ...prev,
                    dayOfWeek: Number(v),
                  }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DAYS_OF_WEEK.map(day => (
                    <SelectItem key={day.value} value={String(day.value)}>
                      {day.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Início</Label>
                <Input
                  type="time"
                  value={availabilityForm.startTime}
                  onChange={e =>
                    setAvailabilityForm(prev => ({
                      ...prev,
                      startTime: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Fim</Label>
                <Input
                  type="time"
                  value={availabilityForm.endTime}
                  onChange={e =>
                    setAvailabilityForm(prev => ({
                      ...prev,
                      endTime: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsAvailabilityDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCreateAvailability}
              disabled={createAvailability.isPending}
              className="gradient-primary text-white border-0"
            >
              {createAvailability.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Adicionar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Block Date Dialog */}
      <Dialog open={isBlockedDialogOpen} onOpenChange={setIsBlockedDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Bloquear Data</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Selecione a Data</Label>
              <Calendar
                mode="single"
                selected={selectedBlockDate}
                onSelect={setSelectedBlockDate}
                locale={ptBR}
                className="rounded-lg border mx-auto"
              />
            </div>

            <div className="flex items-center justify-between">
              <Label>Dia Inteiro</Label>
              <Switch
                checked={blockedForm.isFullDay}
                onCheckedChange={checked =>
                  setBlockedForm(prev => ({ ...prev, isFullDay: checked }))
                }
              />
            </div>

            {!blockedForm.isFullDay && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Início</Label>
                  <Input
                    type="time"
                    value={blockedForm.startTime}
                    onChange={e =>
                      setBlockedForm(prev => ({
                        ...prev,
                        startTime: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Fim</Label>
                  <Input
                    type="time"
                    value={blockedForm.endTime}
                    onChange={e =>
                      setBlockedForm(prev => ({
                        ...prev,
                        endTime: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label>Motivo (opcional)</Label>
              <Input
                value={blockedForm.reason}
                onChange={e =>
                  setBlockedForm(prev => ({ ...prev, reason: e.target.value }))
                }
                placeholder="Ex: Feriado, Viagem..."
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsBlockedDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button
              onClick={handleCreateBlockedDate}
              disabled={createBlockedDate.isPending || !selectedBlockDate}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {createBlockedDate.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Bloquear
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Availability Confirmation */}
      <AlertDialog
        open={!!deleteAvailabilityId}
        onOpenChange={() => setDeleteAvailabilityId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover horário?</AlertDialogTitle>
            <AlertDialogDescription>
              Este horário será removido da sua agenda semanal.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deleteAvailabilityId &&
                deleteAvailability.mutate({ id: deleteAvailabilityId })
              }
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Blocked Date Confirmation */}
      <AlertDialog
        open={!!deleteBlockedId}
        onOpenChange={() => setDeleteBlockedId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remover bloqueio?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta data voltará a estar disponível para agendamentos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() =>
                deleteBlockedId &&
                deleteBlockedDate.mutate({ id: deleteBlockedId })
              }
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
