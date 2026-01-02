import { useState, useRef } from "react";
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
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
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

  // Generate available time slots for selected date
  const getAvailableSlots = () => {
    if (!selectedDate || !availability) return [];
    
    const dayOfWeek = selectedDate.getDay();
    const dayAvailability = availability.filter(a => a.dayOfWeek === dayOfWeek && a.isActive);
    
    if (dayAvailability.length === 0) return [];
    
    const slots: string[] = [];
    
    dayAvailability.forEach(av => {
      const [startHour, startMin] = av.startTime.split(':').map(Number);
      const [endHour, endMin] = av.endTime.split(':').map(Number);
      
      let current = new Date(2000, 0, 1, startHour, startMin);
      const end = new Date(2000, 0, 1, endHour, endMin);
      
      while (current < end) {
        const timeStr = format(current, 'HH:mm');
        
        // Check if slot is already booked
        const isBooked = dateAppointments?.some(apt => apt.appointmentTime === `${timeStr}:00`);
        
        if (!isBooked) {
          slots.push(timeStr);
        }
        
        current = new Date(current.getTime() + 30 * 60000); // 30 min slots
      }
    });
    
    return slots;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    
    setHasSignature(true);
  };

  const handleMouseUp = () => {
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

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    return numbers
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .replace(/(-\d{4})\d+?$/, '$1');
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setFormData(prev => ({ ...prev, phone: formatted }));
  };

  // Step handlers
  const handleDadosSubmit = async () => {
    if (!formData.name || !formData.email || !formData.phone) {
      toast.error('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    try {
      const result = await createPatient.mutateAsync({
        name: formData.name,
        email: formData.email,
        phone: formData.phone.replace(/\D/g, ''),
        cpf: '', // Removido
        birthDate: undefined, // Removido
        address: undefined, // Removido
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
                  <span className={`ml-2 text-xs sm:text-sm font-medium whitespace-nowrap ${
                    index <= currentStepIndex ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                    {s.label}
                  </span>
                  {index < steps.length - 1 && (
                    <div className={`w-6 sm:w-12 h-0.5 mx-1 sm:mx-2 ${
                      index < currentStepIndex ? 'bg-primary' : 'bg-muted-foreground/30'
                    }`} />
                  )}
                </div>
              );
            })}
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
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo *</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Seu nome completo"
                  className="text-base"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">E-mail *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="seu@email.com"
                  className="text-base"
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
                  className="text-base"
                />
              </div>

              <div className="flex justify-end pt-4 gap-2">
                <Button 
                  variant="outline"
                  onClick={() => setFormData({ name: '', email: '', phone: '', notes: '' })}
                >
                  Limpar
                </Button>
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
              <CardTitle className="text-2xl font-serif">Escolha Data e Horário</CardTitle>
              <CardDescription>
                Selecione um horário disponível para sua consulta
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-center">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => {
                    const today = startOfDay(new Date());
                    return isBefore(date, today) || 
                           (blockedDates?.some(bd => format(new Date(bd.blockedDate), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')) || false);
                  }}
                  className="w-full"
                />
              </div>

              {selectedDate && availableSlots.length > 0 && (
                <div className="space-y-3">
                  <Label>Horários Disponíveis</Label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {availableSlots.map((slot) => (
                      <Button
                        key={slot}
                        variant={selectedTime === slot ? 'default' : 'outline'}
                        onClick={() => setSelectedTime(slot)}
                        className={selectedTime === slot ? 'gradient-primary text-white border-0' : ''}
                        size="sm"
                      >
                        {slot}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {selectedDate && availableSlots.length === 0 && (
                <div className="p-4 rounded-lg bg-orange-50 border border-orange-200">
                  <p className="text-sm text-orange-700">
                    Nenhum horário disponível para esta data. Escolha outro dia.
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="notes">Observações (opcional)</Label>
                <Textarea
                  id="notes"
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  placeholder="Descreva seus sintomas ou dúvidas..."
                  className="min-h-24 text-base"
                />
              </div>

              <div className="flex justify-between pt-4 gap-2">
                <Button 
                  variant="outline"
                  onClick={() => setStep('dados')}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Voltar
                </Button>
                <Button 
                  onClick={handleHorarioSubmit}
                  disabled={createAppointment.isPending || !selectedTime}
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
                Leia e assine o TCLE para confirmar sua consulta
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="max-h-64 overflow-y-auto p-4 rounded-lg bg-muted/50 border border-border text-sm whitespace-pre-wrap">
                {TCLE_TEXT}
              </div>

              <div className="space-y-2">
                <Label>Sua Assinatura *</Label>
                <div className="border-2 border-dashed border-border rounded-lg overflow-hidden bg-white">
                  <canvas
                    ref={canvasRef}
                    width={400}
                    height={150}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    className="w-full cursor-crosshair bg-white touch-none"
                    style={{ touchAction: 'none' }}
                  />
                </div>
                {!hasSignature && (
                  <p className="text-xs text-muted-foreground">
                    Clique e arraste para assinar
                  </p>
                )}
              </div>

              <div className="flex justify-between pt-4 gap-2">
                <Button 
                  variant="outline"
                  onClick={clearSignature}
                  disabled={!hasSignature}
                >
                  Limpar Assinatura
                </Button>
                <div className="flex gap-2">
                  <Button 
                    variant="outline"
                    onClick={() => setStep('horario')}
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Voltar
                  </Button>
                  <Button 
                    onClick={handleTcleSubmit}
                    disabled={createTcle.isPending || !hasSignature}
                    className="gradient-primary text-white border-0"
                  >
                    {createTcle.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : null}
                    Confirmar
                    <Check className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 'confirmacao' && (
          <Card className="border-0 elegant-shadow">
            <CardHeader className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-green-600" />
                </div>
              </div>
              <CardTitle className="text-2xl font-serif">Consulta Agendada!</CardTitle>
              <CardDescription>
                Sua consulta foi confirmada com sucesso
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 space-y-3">
                <p className="text-sm text-blue-900">
                  <strong>✓ Confirmação enviada por WhatsApp</strong>
                </p>
                <p className="text-sm text-blue-700">
                  Você receberá uma mensagem com sua senha de acesso e o link da videochamada.
                </p>
              </div>

              <div className="space-y-3 p-4 rounded-lg bg-muted/50">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Data da Consulta</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedDate && format(selectedDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-foreground">Horário</p>
                    <p className="text-sm text-muted-foreground">{selectedTime}</p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-amber-50 border border-amber-200">
                <p className="text-sm text-amber-900">
                  <strong>💡 Dica:</strong> Certifique-se de ter uma conexão estável de internet e estar em um local tranquilo para a consulta.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-4">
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
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
