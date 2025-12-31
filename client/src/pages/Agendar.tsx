import { useState, useRef, useEffect } from "react";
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
  Loader2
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
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    cpf: '',
    birthDate: '',
    address: '',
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

  // Generate available time slots for selected date
  const getAvailableSlots = () => {
    if (!selectedDate || !availability) return [];
    
    const dayOfWeek = selectedDate.getDay();
    const dayAvailability = availability.filter(a => a.dayOfWeek === dayOfWeek && a.isActive);
    
    if (dayAvailability.length === 0) return [];
    
    const slots: string[] = [];
    const bookedTimes = dateAppointments?.map(a => a.appointmentTime) || [];
    
    dayAvailability.forEach(slot => {
      const [startHour, startMin] = slot.startTime.split(':').map(Number);
      const [endHour, endMin] = slot.endTime.split(':').map(Number);
      
      let currentHour = startHour;
      let currentMin = startMin;
      
      while (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
        const timeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}:00`;
        
        if (!bookedTimes.includes(timeStr)) {
          slots.push(`${String(currentHour).padStart(2, '0')}:${String(currentMin).padStart(2, '0')}`);
        }
        
        currentMin += 30;
        if (currentMin >= 60) {
          currentMin = 0;
          currentHour++;
        }
      }
    });
    
    return slots;
  };

  // Check if date is available
  const isDateDisabled = (date: Date) => {
    // Disable past dates
    if (isBefore(date, startOfDay(new Date()))) return true;
    
    // Disable dates more than 30 days in the future
    if (isBefore(addDays(new Date(), 30), date)) return true;
    
    // Check blocked dates
    const dateStr = format(date, 'yyyy-MM-dd');
    const isBlocked = blockedDates?.some(b => {
      const blockedStr = format(new Date(b.blockedDate), 'yyyy-MM-dd');
      return blockedStr === dateStr && b.isFullDay;
    });
    if (isBlocked) return true;
    
    // Check if day has availability
    const dayOfWeek = date.getDay();
    const hasAvailability = availability?.some(a => a.dayOfWeek === dayOfWeek && a.isActive);
    
    return !hasAvailability;
  };

  // Canvas signature handlers
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
  }, [step]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = 'touches' in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;
    
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasSignature(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  // Form handlers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .replace(/(-\d{4})\d+?$/, '$1');
  };

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value);
    setFormData(prev => ({ ...prev, cpf: formatted }));
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setFormData(prev => ({ ...prev, phone: formatted }));
  };

  // Step handlers
  const handleDadosSubmit = async () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.cpf) {
      toast.error('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    try {
      const result = await createPatient.mutateAsync({
        name: formData.name,
        email: formData.email,
        phone: formData.phone.replace(/\D/g, ''),
        cpf: formData.cpf.replace(/\D/g, ''),
        birthDate: formData.birthDate || undefined,
        address: formData.address || undefined,
      });
      
      setPatientId(result.id);
      setStep('horario');
    } catch (error) {
      toast.error('Erro ao salvar dados. Tente novamente.');
    }
  };

  const handleHorarioSubmit = async () => {
    if (!selectedDate || !selectedTime || !patientId) {
      toast.error('Por favor, selecione uma data e horário.');
      return;
    }

    try {
      const result = await createAppointment.mutateAsync({
        patientId,
        appointmentDate: format(selectedDate, 'yyyy-MM-dd'),
        appointmentTime: `${selectedTime}:00`,
        notes: formData.notes || undefined,
      });
      
      setAppointmentId(result.id);
      setMeetingLink(result.meetingLink);
      setStep('tcle');
    } catch (error) {
      toast.error('Erro ao agendar consulta. Tente novamente.');
    }
  };

  const handleTcleSubmit = async () => {
    if (!hasSignature || !patientId || !appointmentId) {
      toast.error('Por favor, assine o termo para continuar.');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const signatureData = canvas.toDataURL('image/png');
      
      await createTcle.mutateAsync({
        patientId,
        appointmentId,
        signatureData,
        ipAddress: undefined,
        userAgent: navigator.userAgent,
      });
      
      setStep('confirmacao');
      toast.success('Consulta agendada com sucesso!');
    } catch (error) {
      toast.error('Erro ao salvar assinatura. Tente novamente.');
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
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border/50">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <span className="font-serif text-xl font-semibold text-foreground">Dr. Nathan L. G. Leão</span>
          </Link>
          
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar
            </Button>
          </Link>
        </div>
      </nav>

      <div className="pt-24 pb-12 px-4">
        <div className="container max-w-4xl">
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {steps.map((s, index) => (
                <div key={s.id} className="flex items-center">
                  <div className={`
                    flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all
                    ${index <= currentStepIndex 
                      ? 'border-primary bg-primary text-white' 
                      : 'border-muted-foreground/30 text-muted-foreground'}
                  `}>
                    {index < currentStepIndex ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <s.icon className="w-5 h-5" />
                    )}
                  </div>
                  <span className={`ml-2 text-sm font-medium hidden sm:block ${
                    index <= currentStepIndex ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {s.label}
                  </span>
                  {index < steps.length - 1 && (
                    <div className={`w-12 sm:w-24 h-0.5 mx-2 sm:mx-4 ${
                      index < currentStepIndex ? 'bg-primary' : 'bg-muted-foreground/30'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Step Content */}
          {step === 'dados' && (
            <Card className="border-0 elegant-shadow">
              <CardHeader>
                <CardTitle className="text-2xl font-serif">Seus Dados</CardTitle>
                <CardDescription>
                  Preencha suas informações para agendar a consulta
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nome Completo *</Label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Seu nome completo"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cpf">CPF *</Label>
                    <Input
                      id="cpf"
                      name="cpf"
                      value={formData.cpf}
                      onChange={handleCPFChange}
                      placeholder="000.000.000-00"
                      maxLength={14}
                    />
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">E-mail *</Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="seu@email.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefone (WhatsApp) *</Label>
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handlePhoneChange}
                      placeholder="(00) 00000-0000"
                      maxLength={15}
                    />
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="birthDate">Data de Nascimento</Label>
                    <Input
                      id="birthDate"
                      name="birthDate"
                      type="date"
                      value={formData.birthDate}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="address">Endereço</Label>
                    <Input
                      id="address"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Cidade, Estado"
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button 
                    onClick={handleDadosSubmit}
                    disabled={createPatient.isPending}
                    className="gradient-primary text-white border-0"
                  >
                    {createPatient.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : null}
                    Continuar
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 'horario' && (
            <Card className="border-0 elegant-shadow">
              <CardHeader>
                <CardTitle className="text-2xl font-serif">Escolha o Horário</CardTitle>
                <CardDescription>
                  Selecione a data e horário mais conveniente para você
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <Label className="mb-4 block">Selecione a Data</Label>
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={isDateDisabled}
                      locale={ptBR}
                      className="rounded-lg border"
                    />
                  </div>
                  
                  <div>
                    <Label className="mb-4 block">Horários Disponíveis</Label>
                    {selectedDate ? (
                      availableSlots.length > 0 ? (
                        <div className="grid grid-cols-3 gap-2">
                          {availableSlots.map(time => (
                            <Button
                              key={time}
                              variant={selectedTime === time ? "default" : "outline"}
                              className={selectedTime === time ? "gradient-primary text-white border-0" : ""}
                              onClick={() => setSelectedTime(time)}
                            >
                              <Clock className="w-4 h-4 mr-1" />
                              {time}
                            </Button>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-center py-8">
                          Nenhum horário disponível para esta data.
                        </p>
                      )
                    ) : (
                      <p className="text-muted-foreground text-center py-8">
                        Selecione uma data para ver os horários disponíveis.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-6">
                  <Label htmlFor="notes">Observações (opcional)</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    placeholder="Descreva brevemente o motivo da consulta..."
                    className="mt-2"
                  />
                </div>

                <div className="flex justify-between pt-6">
                  <Button variant="outline" onClick={() => setStep('dados')}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Voltar
                  </Button>
                  <Button 
                    onClick={handleHorarioSubmit}
                    disabled={!selectedDate || !selectedTime || createAppointment.isPending}
                    className="gradient-primary text-white border-0"
                  >
                    {createAppointment.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : null}
                    Continuar
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 'tcle' && (
            <Card className="border-0 elegant-shadow">
              <CardHeader>
                <CardTitle className="text-2xl font-serif">Termo de Consentimento</CardTitle>
                <CardDescription>
                  Leia atentamente e assine o TCLE para confirmar sua consulta
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-muted/50 rounded-lg p-4 mb-6 max-h-64 overflow-y-auto">
                  <pre className="whitespace-pre-wrap text-sm text-foreground font-sans">
                    {TCLE_TEXT}
                  </pre>
                </div>

                <div className="space-y-4">
                  <Label>Assinatura Digital</Label>
                  <p className="text-sm text-muted-foreground">
                    Use o mouse ou o dedo para assinar no campo abaixo
                  </p>
                  
                  <div className="border rounded-lg p-2 bg-white">
                    <canvas
                      ref={canvasRef}
                      width={600}
                      height={150}
                      className="w-full border rounded cursor-crosshair touch-none"
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={stopDrawing}
                      onMouseLeave={stopDrawing}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={stopDrawing}
                    />
                  </div>
                  
                  <Button variant="outline" size="sm" onClick={clearSignature}>
                    Limpar Assinatura
                  </Button>
                </div>

                <div className="flex justify-between pt-6">
                  <Button variant="outline" onClick={() => setStep('horario')}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Voltar
                  </Button>
                  <Button 
                    onClick={handleTcleSubmit}
                    disabled={!hasSignature || createTcle.isPending}
                    className="gradient-primary text-white border-0"
                  >
                    {createTcle.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : null}
                    Confirmar Agendamento
                    <Check className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {step === 'confirmacao' && (
            <Card className="border-0 elegant-shadow">
              <CardContent className="pt-12 pb-8 text-center">
                <div className="w-20 h-20 rounded-full gradient-primary flex items-center justify-center mx-auto mb-6">
                  <CheckCircle2 className="w-10 h-10 text-white" />
                </div>
                
                <h2 className="text-3xl font-serif font-bold text-foreground mb-4">
                  Consulta Agendada!
                </h2>
                
                <p className="text-muted-foreground mb-8 max-w-md mx-auto">
                  Sua consulta foi agendada com sucesso. Você receberá uma confirmação 
                  por WhatsApp com o link da videochamada no dia da consulta.
                </p>

                <div className="bg-muted/50 rounded-lg p-6 mb-8 max-w-md mx-auto">
                  <div className="space-y-3 text-left">
                    <div className="flex items-center gap-3">
                      <CalendarIcon className="w-5 h-5 text-primary" />
                      <span className="font-medium">
                        {selectedDate && format(selectedDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-primary" />
                      <span className="font-medium">{selectedTime}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-primary" />
                      <span className="font-medium">{formData.name}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Link href="/">
                    <Button variant="outline">
                      Voltar ao Início
                    </Button>
                  </Link>
                  <Link href="/blog">
                    <Button className="gradient-primary text-white border-0">
                      Ler Artigos de Saúde
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
