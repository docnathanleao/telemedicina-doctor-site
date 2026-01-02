import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  Edit2,
  Trash2,
  HelpCircle,
  GripVertical,
  Save,
  X,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import AdminLayout from "./AdminLayout";

interface FaqFormData {
  question: string;
  answer: string;
  category: string;
  order: number;
}

export default function FaqAdmin() {
  const utils = trpc.useUtils();

  const { data: faqs, isLoading } = trpc.faq.getAll.useQuery();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<FaqFormData>({
    question: "",
    answer: "",
    category: "",
    order: 0,
  });

  const createMutation = trpc.faq.create.useMutation({
    onSuccess: () => {
      utils.faq.getAll.invalidate();
      utils.faq.getActive.invalidate();
      toast.success("Pergunta criada com sucesso");
      resetForm();
    },
    onError: error => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.faq.update.useMutation({
    onSuccess: () => {
      utils.faq.getAll.invalidate();
      utils.faq.getActive.invalidate();
      toast.success("Pergunta atualizada");
      resetForm();
    },
    onError: error => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.faq.delete.useMutation({
    onSuccess: () => {
      utils.faq.getAll.invalidate();
      utils.faq.getActive.invalidate();
      toast.success("Pergunta excluída");
    },
    onError: error => {
      toast.error(error.message);
    },
  });

  const toggleActiveMutation = trpc.faq.update.useMutation({
    onSuccess: () => {
      utils.faq.getAll.invalidate();
      utils.faq.getActive.invalidate();
    },
    onError: error => {
      toast.error(error.message);
    },
  });

  const resetForm = () => {
    setFormData({ question: "", answer: "", category: "", order: 0 });
    setEditingId(null);
    setIsDialogOpen(false);
  };

  const handleEdit = (faq: any) => {
    setFormData({
      question: faq.question,
      answer: faq.answer,
      category: faq.category || "",
      order: faq.order || 0,
    });
    setEditingId(faq.id);
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!formData.question.trim() || !formData.answer.trim()) {
      toast.error("Preencha a pergunta e a resposta");
      return;
    }

    if (editingId) {
      updateMutation.mutate({
        id: editingId,
        ...formData,
        category: formData.category || undefined,
      });
    } else {
      createMutation.mutate({
        ...formData,
        category: formData.category || undefined,
      });
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-serif font-bold text-foreground">
              Perguntas Frequentes
            </h1>
            <p className="text-muted-foreground">
              Gerencie as FAQs exibidas no site
            </p>
          </div>
          <Button
            onClick={() => setIsDialogOpen(true)}
            className="gradient-primary text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nova Pergunta
          </Button>
        </div>

        {/* FAQ List */}
        <Card className="border-0 elegant-shadow">
          <CardHeader>
            <CardTitle>Todas as Perguntas</CardTitle>
            <CardDescription>
              Arraste para reordenar ou use os botões para editar
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Carregando perguntas...
              </div>
            ) : faqs && faqs.length > 0 ? (
              <div className="space-y-3">
                {faqs.map(faq => (
                  <div
                    key={faq.id}
                    className={`p-4 rounded-lg border ${faq.isActive ? "border-border bg-card" : "border-dashed border-muted bg-muted/30"} hover:shadow-md transition-shadow`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="text-muted-foreground cursor-move">
                        <GripVertical className="w-5 h-5" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <HelpCircle className="w-4 h-4 text-primary flex-shrink-0" />
                          <h3
                            className={`font-medium ${!faq.isActive ? "text-muted-foreground" : "text-foreground"}`}
                          >
                            {faq.question}
                          </h3>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 ml-6">
                          {faq.answer}
                        </p>
                        {faq.category && (
                          <span className="inline-block mt-2 ml-6 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                            {faq.category}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Label
                            htmlFor={`active-${faq.id}`}
                            className="text-sm text-muted-foreground"
                          >
                            Ativo
                          </Label>
                          <Switch
                            id={`active-${faq.id}`}
                            checked={faq.isActive}
                            onCheckedChange={checked =>
                              toggleActiveMutation.mutate({
                                id: faq.id,
                                isActive: checked,
                              })
                            }
                          />
                        </div>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(faq)}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>
                                Excluir pergunta?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação não pode ser desfeita. A pergunta será
                                permanentemente excluída.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() =>
                                  deleteMutation.mutate({ id: faq.id })
                                }
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <HelpCircle className="w-12 h-12 text-muted-foreground/50 mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  Nenhuma pergunta cadastrada ainda.
                </p>
                <Button onClick={() => setIsDialogOpen(true)} variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Adicionar Primeira Pergunta
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Create/Edit Dialog */}
        <Dialog open={isDialogOpen} onOpenChange={open => !open && resetForm()}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>
                {editingId ? "Editar Pergunta" : "Nova Pergunta"}
              </DialogTitle>
              <DialogDescription>
                {editingId
                  ? "Atualize os dados da pergunta frequente"
                  : "Adicione uma nova pergunta frequente ao site"}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="question">Pergunta *</Label>
                <Input
                  id="question"
                  placeholder="Ex: Como funciona a consulta por telemedicina?"
                  value={formData.question}
                  onChange={e =>
                    setFormData({ ...formData, question: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="answer">Resposta *</Label>
                <Textarea
                  id="answer"
                  placeholder="Digite a resposta completa..."
                  value={formData.answer}
                  onChange={e =>
                    setFormData({ ...formData, answer: e.target.value })
                  }
                  rows={5}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Categoria (opcional)</Label>
                  <Input
                    id="category"
                    placeholder="Ex: Agendamento"
                    value={formData.category}
                    onChange={e =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="order">Ordem</Label>
                  <Input
                    id="order"
                    type="number"
                    min="0"
                    value={formData.order}
                    onChange={e =>
                      setFormData({
                        ...formData,
                        order: parseInt(e.target.value) || 0,
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={resetForm}>
                <X className="w-4 h-4 mr-2" />
                Cancelar
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="gradient-primary text-white"
              >
                <Save className="w-4 h-4 mr-2" />
                {editingId ? "Salvar Alterações" : "Criar Pergunta"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
