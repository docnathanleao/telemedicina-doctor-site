import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  User,
  Phone,
  Mail,
  Calendar,
  FileText,
  Eye,
  MapPin,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function AdminPacientes() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: patients, isLoading } = trpc.patient.getAll.useQuery();
  const { data: patientDetails } = trpc.patient.getById.useQuery(
    { id: selectedPatient! },
    { enabled: !!selectedPatient }
  );
  const deletePatient = trpc.patient.delete.useMutation({
    onSuccess: () => {
      utils.patient.getAll.invalidate();
      setSelectedPatient(null);
      toast.success("Paciente deletado com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao deletar paciente");
    },
  });
  const { data: patientDocuments } = trpc.document.getByPatient.useQuery(
    { patientId: selectedPatient! },
    { enabled: !!selectedPatient }
  );
  const { data: patientTcles } = trpc.tcle.getByPatient.useQuery(
    { patientId: selectedPatient! },
    { enabled: !!selectedPatient }
  );

  const filteredPatients =
    patients?.filter(patient => {
      const matchesSearch =
        !searchTerm ||
        patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (patient.cpf && patient.cpf.includes(searchTerm)) ||
        patient.phone.includes(searchTerm);
      return matchesSearch;
    }) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-serif font-bold text-foreground">
          Pacientes
        </h1>
        <p className="text-muted-foreground">
          Visualize todos os pacientes cadastrados
        </p>
      </div>

      {/* Search */}
      <Card className="border-0 elegant-shadow">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, email ou telefone..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-0 elegant-shadow">
        <CardContent className="pt-6">
          {isLoading ? (
            <div className="text-center py-8 text-muted-foreground">
              Carregando pacientes...
            </div>
          ) : filteredPatients.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Paciente</TableHead>
                    <TableHead>Telefone</TableHead>
                    <TableHead>Cadastrado em</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPatients.map(patient => (
                    <TableRow key={patient.id}>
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
                      <TableCell>{patient.phone}</TableCell>
                      <TableCell>
                        {format(new Date(patient.createdAt), "dd/MM/yyyy", {
                          locale: ptBR,
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedPatient(patient.id)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (window.confirm("Tem certeza que deseja deletar este paciente e todas as suas consultas? Esta ação não pode ser desfeita.")) {
                                deletePatient.mutate({ id: patient.id });
                              }
                            }}
                            title="Deletar"
                          >
                            <XCircle className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <User className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Nenhum paciente encontrado</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Patient Details Dialog */}
      <Dialog
        open={!!selectedPatient}
        onOpenChange={() => setSelectedPatient(null)}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-serif">
              Detalhes do Paciente
            </DialogTitle>
          </DialogHeader>

          {patientDetails && (
            <div className="space-y-6">
              {/* Patient Info */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <User className="w-4 h-4 text-primary" />
                  Informações Pessoais
                </h3>
                <div className="grid grid-cols-2 gap-4 bg-muted/50 p-4 rounded-lg">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Nome Completo
                    </p>
                    <p className="font-medium">{patientDetails.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Mail className="w-3 h-3" /> Email
                    </p>
                    <p className="font-medium">{patientDetails.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <Phone className="w-3 h-3" /> Telefone
                    </p>
                    <p className="font-medium">{patientDetails.phone}</p>
                  </div>
                  {patientDetails.birthDate && (
                    <div>
                      <p className="text-sm text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> Data de Nascimento
                      </p>
                      <p className="font-medium">
                        {format(
                          new Date(patientDetails.birthDate),
                          "dd/MM/yyyy",
                          { locale: ptBR }
                        )}
                      </p>
                    </div>
                  )}

                </div>
              </div>

              {/* TCLEs */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  TCLEs Assinados ({patientTcles?.length || 0})
                </h3>
                {patientTcles && patientTcles.length > 0 ? (
                  <div className="space-y-2">
                    {patientTcles.map(tcle => (
                      <div key={tcle.id} className="bg-muted/50 p-4 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">
                              Consulta #{tcle.appointmentId}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Assinado em{" "}
                              {format(
                                new Date(tcle.signedAt),
                                "dd/MM/yyyy 'às' HH:mm",
                                { locale: ptBR }
                              )}
                            </p>
                          </div>
                          {tcle.documentUrl && (
                            <a
                              href={tcle.documentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline text-sm"
                            >
                              Ver assinatura
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Nenhum TCLE assinado
                  </p>
                )}
              </div>

              {/* Documents */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  Documentos ({patientDocuments?.length || 0})
                </h3>
                {patientDocuments && patientDocuments.length > 0 ? (
                  <div className="space-y-2">
                    {patientDocuments.map(doc => (
                      <a
                        key={doc.id}
                        href={doc.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                      >
                        <FileText className="w-4 h-4 text-primary" />
                        <div className="flex-1">
                          <p className="font-medium">{doc.fileName}</p>
                          <p className="text-xs text-muted-foreground">
                            {doc.documentType} •{" "}
                            {format(new Date(doc.createdAt), "dd/MM/yyyy", {
                              locale: ptBR,
                            })}
                          </p>
                        </div>
                      </a>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Nenhum documento enviado
                  </p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
