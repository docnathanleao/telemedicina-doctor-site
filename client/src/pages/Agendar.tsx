import { useState, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Link } from "wouter";
import { 
  Stethoscope, 
  ArrowLeft, 
  ArrowRight, 
  Check, 
  Calendar as CalendarIcon,
  Clock,
  User,
  FileSignature,
  CheckCircle2,
  Loader2,
  Copy
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { format, addDays, isBefore, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";

type Step = 'dados' | 'horario' | 'tcle' | 'confirmacao';

const TCLE_TEXT = `
TERMO DE CONSENTIMENTO LIVRE E ESCLARECIDO PARA TELECONSULTA

Eu, paciente identificado neste formulário, declaro que:

1. NATUREZA DO ATENDIMENTO
Estou ciente de que a teleconsulta é uma modalidade de atendimento médico realizada à distância, por meio de tecnologias de comunicação, conforme regulamentação do Conselho Federal de Medicina.

2. LIMITAÇÕES DA TELECONSULTA
Compreendo que a teleconsulta possui limitações inerentes à ausência de exame físico presencial, e que o médico poderá solicitar atendimento presencial quando julgar necessário para adequada avaliação do meu quadro clínico.

3. PRIVACIDADE E SEGURANÇA
Autorizo a gravação desta consulta para fins de documentação médica, estando ciente de que todos os dados serão tratados com sigilo e em conformidade com a Lei Geral de Proteção de Dados (LGPD).

4. RESPONSABILIDADES DO PACIENTE
Comprometo-me a:
- Fornecer informações verdadeiras sobre meu estado de saúde;
- Estar em ambiente adequado e com conexão estável de internet;
- Seguir as orientações médicas fornecidas durante a consulta.

5. CONSENTIMENTO
Declaro que li e compreendi todas as informações acima e consinto livremente com a realização da teleconsulta, estando ciente de meus direitos e deveres.

6. REVOGAÇÃO
Estou ciente de que posso revogar este consentimento a qualquer momento, sem prejuízo ao meu atendimento.
`;

export default function Agendar() {
  const [step, setStep] = useState<Step>('dados');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [patientId, setPatientId] = useState<number | null>(null);
  const [appointmentId, setAppointmentId] = useState<number | null>(null);
  const [meetingLink, setMeetingLink] = useState<string>('');
  const [tcleAccepted, setTcleAccepted] = useState(false);
  const [generatedPassword, setGeneratedPassword] = useState<string>('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    notes: ''
  });

  // Queries
  const { data: availability } = trpc.availability.getAll.useQuery();
  const { data: blockedDates } = trpc.blockedDate.getAll.useQuery();
  
  // Get appointments for selected date to check availability
  const { data: dateAppointments } = trpc.appointment.getByDate.useQuery(
    { date: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '' },
    { enabled: !!selectedDate }
  );

  // Mutations
  const createPatient = trpc.patient.create.useMutation();
  const createAppointment = trpc.appointment.create.useMutation();
  const createTcle = trpc.tcle.create.useMutation();
  const sendConfirmationEmail = trpc.email.sendConfirmation.useMutation();

  // Check if a date has available slots
  const hasAvailableSlots = (date: Date) => {
    if (!availability) return false;
    
    const dayOfWeek = date.getDay();
    const dayAvailability = availability.filter(a => a.dayOfWeek === dayOfWeek && a.isActive);
    
    return dayAvailability.length > 0;
  };

  // Generate available time slots for selected date
  const getAvailableSlots = () => {
    if (!selectedDate || !availability) return [];
    
    const dayOfWeek = selectedDate.getDay();
    const dayAvailability = availability.filter(a => a.dayOfWeek === dayOfWeek && a.isActive);
    
    if (dayAvailability.length === 0) return [];
    
    const slots: string[] = [];
    const now = new Date();
    const isToday = format(selectedDate, 'yyyy-MM-dd') === format(now, 'yyyy-MM-dd');
    
    dayAvailability.forEach(av => {
      const [startHour, startMin] = av.startTime.split(':').map(Number);
      const [endHour, endMin] = av.endTime.split(':').map(Number);
      
      let current = new Date(selectedDate);
      current.setHours(startHour, startMin, 0);
      const end = new Date(selectedDate);
      end.setHours(endHour, endMin, 0);
      
      while (current < end) {
        const timeStr = format(current, 'HH:mm');
        
        // Check if slot is in the past (only for today)
        if (isToday && current <= now) {
          current.setMinutes(current.getMinutes() + 30);
          continue;
        }
        
        // Check if slot is already booked
        const isBooked = dateAppointments?.some(apt => apt.appointmentTime === timeStr);
        
        if (!isBooked) {
          slots.push(timeStr);
        }
        
        current.setMinutes(current.getMinutes() + 30);
      }
    });
    
    return slots;
  };

  // Form handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setFormData(prev => ({ ...prev, phone: formatted }));
  };

  const handleDadosSubmit = async () => {
    if (!formData.name || !formData.email || !formData.phone) {
      toast.error('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    try {
      const patient = await createPatient.mutateAsync({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        cpf: '',
        address: '',
        birthDate: format(new Date(), 'yyyy-MM-dd'),
      });
      
      setPatientId(patient.id);
      setStep('horario');
      toast.success('Dados salvos com sucesso!');
    } catch (error) {
      toast.error('Erro ao salvar dados. Tente novamente.');
    }
  };

  const handleHorarioSubmit = async () => {
    if (!selectedDate || !selectedTime || !patientId) {
      toast.error('Por favor, selecione data e horário.');
      return;
    }

    try {
      const appointment = await createAppointment.mutateAsync({
        patientId,
        appointmentDate: format(selectedDate, 'yyyy-MM-dd'),
        appointmentTime: selectedTime,
        notes: formData.notes,
      });
      
      setAppointmentId(appointment.id);
      setMeetingLink(`https://meet.jitsi.org/${appointment.id}`);
      setStep('tcle');
      toast.success('Horário selecionado!');
    } catch (error) {
      toast.error('Erro ao agendar consulta. Tente novamente.');
    }
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  const handleTcleSubmit = async () => {
    if (!tcleAccepted || !patientId || !appointmentId) {
      toast.error('Por favor, confirme que leu e aceita o termo.');
      return;
    }

    try {
      const newPassword = generatePassword();
      setGeneratedPassword(newPassword);
      
      await createTcle.mutateAsync({
        patientId,
        appointmentId,
        signatureData: 'accepted_' + new Date().toISOString(),
        ipAddress: undefined,
        userAgent: navigator.userAgent,
      });
      
      // Send confirmation email
      try {
        await sendConfirmationEmail.mutateAsync({
          patientEmail: formData.email,
          patientName: formData.name,
          password: newPassword,
          appointmentDate: selectedDate ? format(selectedDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : '',
          appointmentTime: selectedTime,
          meetingLink: meetingLink,
        });
      } catch (emailError) {
        console.warn('Email envio falhou, mas consulta foi agendada:', emailError);
      }
      
      setStep('confirmacao');
      toast.success('Consulta agendada com sucesso! Verifique seu email.');
    } catch (error) {
      toast.error('Erro ao confirmar. Tente novamente.');
    }
  };

  const availableSlots = getAvailableSlots();

  const steps = [
    { id: 'dados', label: 'Dados', icon: User },
    { id: 'horario', label: 'Horário', icon: CalendarIcon },
    { id: 'tcle', label: 'TCLE', icon: FileSignature },
    { id: 'confirmacao', label: 'Confirmação', icon: CheckCircle2 },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === step);

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border/50">
        <div className="container flex items-center justify-between h-16 px-4">
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif font-semibold text-foreground hidden sm:block">Dr. Nathan L. G. Leão</span>
          </Link>
          
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Voltar</span>
            </Button>
          </Link>
        </div>
      </nav>

      <div className="container px-4 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between overflow-x-auto pb-4">
            {steps.map((s, index) => {
              const StepIcon = s.icon;
              return (
                <div key={s.id} className="flex items-center flex-shrink-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                    index <= currentStepIndex 
                      ? 'gradient-primary text-white' 
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {index < currentStepIndex ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <StepIcon className="w-5 h-5" />
                    )}
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-12 h-1 mx-2 rounded-full ${
                      index < currentStepIndex ? 'gradient-primary' : 'bg-muted'
                    }`} />
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-2 overflow-x-auto">
            {steps.map((s) => (
              <span key={s.id} className="flex-shrink-0">{s.label}</span>
            ))}
          </div>
        </div>

        {/* Step: Dados */}
        {step === 'dados' && (
          <Card className="border-0 elegant-shadow">
            <CardHeader>
              <CardTitle className="text-2xl font-serif">Seus Dados</CardTitle>
              <CardDescription>
                Preencha suas informações para agendar a consulta
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Seu nome completo"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="seu@email.com"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefone/WhatsApp *</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handlePhoneChange}
                  placeholder="(11) 98765-4321"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Observações (opcional)</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Descreva brevemente seu motivo de consulta..."
                  className="resize-none"
                  rows={4}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  onClick={handleDadosSubmit}
                  disabled={createPatient.isPending}
                  className="gradient-primary text-white border-0"
                >
                  {createPatient.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : null}
                  Próximo
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step: Horário */}
        {step === 'horario' && (
          <Card className="border-0 elegant-shadow">
            <CardHeader>
              <CardTitle className="text-2xl font-serif">Escolha a Data e Horário</CardTitle>
              <CardDescription>
                Selecione uma data e horário disponível
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Calendar */}
                <div className="space-y-2">
                  <Label>Data *</Label>
                  <div className="border border-border rounded-lg p-4 bg-background">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={(date) => {
                        const today = startOfDay(new Date());
                        const maxDate = addDays(today, 60);
                        const isBlocked = blockedDates?.some(bd => format(bd.blockedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')) ?? false;
                        const isDisabled = isBefore(date, today) || date > maxDate || isBlocked || !hasAvailableSlots(date);
                        return isDisabled;
                      }}
                      className="w-full"
                      modifiers={{
                        available: (date) => {
                          const today = startOfDay(new Date());
                          const maxDate = addDays(today, 60);
                          const isBlocked = blockedDates?.some(bd => format(bd.blockedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')) ?? false;
                          return !isBefore(date, today) && date <= maxDate && !isBlocked && hasAvailableSlots(date);
                        }
                      }}
                      modifiersClassNames={{
                        available: "bg-primary/10 text-primary font-semibold hover:bg-primary/20"
                      }}
                    />
                  </div>
                </div>

                {/* Time Slots */}
                <div className="space-y-2">
                  <Label>Horário *</Label>
                  <div className="border border-border rounded-lg p-4 bg-background max-h-80 overflow-y-auto">
                    {selectedDate ? (
                      <div className="grid grid-cols-2 gap-2">
                        {availableSlots.length > 0 ? (
                          availableSlots.map((slot) => (
                            <Button
                              key={slot}
                              variant={selectedTime === slot ? 'default' : 'outline'}
                              onClick={() => setSelectedTime(slot)}
                              className={selectedTime === slot ? 'gradient-primary text-white border-0' : ''}
                            >
                              {slot}
                            </Button>
                          ))
                        ) : (
                          <p className="col-span-2 text-sm text-muted-foreground text-center py-4">
                            Nenhum horário disponível para esta data
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        Selecione uma data para ver os horários disponíveis
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex justify-between gap-2 pt-4">
                <Button 
                  variant="outline"
                  onClick={() => setStep('dados')}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
                <Button 
                  onClick={handleHorarioSubmit}
                  disabled={createAppointment.isPending || !selectedDate || !selectedTime}
                  className="gradient-primary text-white border-0"
                >
                  {createAppointment.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : null}
                  Próximo
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step: TCLE */}
        {step === 'tcle' && (
          <Card className="border-0 elegant-shadow">
            <CardHeader>
              <CardTitle className="text-2xl font-serif">Termo de Consentimento</CardTitle>
              <CardDescription>
                Leia e confirme o TCLE para confirmar sua consulta
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="max-h-64 overflow-y-auto p-4 rounded-lg bg-muted/50 border border-border text-sm whitespace-pre-wrap">
                {TCLE_TEXT}
              </div>

              <div className="space-y-4 p-4 rounded-lg bg-blue-50 border border-blue-200">
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="tcle-accept"
                    checked={tcleAccepted}
                    onChange={(e) => setTcleAccepted(e.target.checked)}
                    className="mt-1 w-5 h-5 cursor-pointer"
                  />
                  <label htmlFor="tcle-accept" className="cursor-pointer text-sm text-blue-900">
                    <strong>Eu li e aceito o Termo de Consentimento Livre e Esclarecido</strong>
                  </label>
                </div>
              </div>

              <div className="flex justify-between pt-4 gap-2">
                <Button 
                  variant="outline"
                  onClick={() => setStep('horario')}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
                <Button 
                  onClick={handleTcleSubmit}
                  disabled={createTcle.isPending || !tcleAccepted}
                  className="gradient-primary text-white border-0"
                >
                  {createTcle.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : null}
                  Confirmar
                  <Check className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step: Confirmação */}
        {step === 'confirmacao' && (
          <div className="space-y-6 max-w-2xl mx-auto">
            {/* Success Card */}
            <Card className="border-0 elegant-shadow">
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-4">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-green-100 to-green-50 flex items-center justify-center">
                    <CheckCircle2 className="w-10 h-10 text-green-600" />
                  </div>
                </div>
                <CardTitle className="text-3xl font-serif text-foreground">Consulta Agendada!</CardTitle>
                <CardDescription className="text-base mt-2">
                  Sua consulta foi confirmada com sucesso
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Appointment Details */}
            <Card className="border-0 elegant-shadow">
              <CardHeader>
                <CardTitle className="text-lg">Detalhes da Consulta</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="p-6 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 border-2 border-primary/20">
                  <p className="text-lg text-foreground leading-relaxed">
                    Sua consulta ficou agendada dia{' '}
                    <span className="font-bold text-primary">
                      {selectedDate && format(selectedDate, "dd 'de' MMMM", { locale: ptBR })}
                    </span>
                    {' '}às{' '}
                    <span className="font-bold text-primary">{selectedTime}</span>.
                  </p>
                  <p className="text-base text-muted-foreground mt-3">
                    Você receberá uma mensagem de WhatsApp com as informações de acesso.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Credentials Card */}
            <Card className="border-0 elegant-shadow border-2 border-primary/20">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Suas Credenciais de Acesso
                </CardTitle>
                <CardDescription>
                  Use estas informações para acessar sua página de consultas e arquivos
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-lg bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20">
                  <p className="text-xs font-medium text-muted-foreground mb-2">EMAIL</p>
                  <p className="text-base font-mono text-foreground break-all">{formData.email}</p>
                </div>
                <div className="p-4 rounded-lg bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20">
                  <p className="text-xs font-medium text-muted-foreground mb-2">SENHA TEMPORÁRIA</p>
                  <div className="flex items-center gap-2">
                    <p className="text-base font-mono text-foreground flex-1 break-all">{generatedPassword}</p>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        navigator.clipboard.writeText(generatedPassword);
                        toast.success('Senha copiada!');
                      }}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                  <p className="text-xs text-amber-900">
                    <strong>⚠️ Importante:</strong> Guarde suas credenciais em local seguro. Você poderá alterar sua senha após o primeiro acesso.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* WhatsApp Confirmation */}
            <Card className="border-0 elegant-shadow bg-gradient-to-br from-green-50 to-green-50/50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-green-900">Confirmação por WhatsApp</p>
                    <p className="text-sm text-green-800 mt-1">
                      Você receberá uma mensagem no WhatsApp com o link da videochamada e suas credenciais de acesso.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Link href="/" className="flex-1">
                <Button variant="outline" className="w-full">
                  Voltar ao Início
                </Button>
              </Link>
              <Link href="/patient/login" className="flex-1">
                <Button className="w-full gradient-primary text-white border-0">
                  Acessar Minha Conta
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
