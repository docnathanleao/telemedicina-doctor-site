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
  Star,
  Check,
  X,
  Eye,
  EyeOff,
  Trash2,
  MessageSquare,
  TrendingUp,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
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

export default function Avaliacoes() {
  const utils = trpc.useUtils();

  const { data: reviews, isLoading } = trpc.review.getAll.useQuery();
  const { data: stats } = trpc.review.getStats.useQuery();

  const approveMutation = trpc.review.approve.useMutation({
    onSuccess: () => {
      utils.review.getAll.invalidate();
      utils.review.getStats.invalidate();
      toast.success("Avaliação atualizada");
    },
    onError: error => {
      toast.error(error.message);
    },
  });

  const togglePublicMutation = trpc.review.togglePublic.useMutation({
    onSuccess: () => {
      utils.review.getAll.invalidate();
      toast.success("Visibilidade atualizada");
    },
    onError: error => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.review.delete.useMutation({
    onSuccess: () => {
      utils.review.getAll.invalidate();
      utils.review.getStats.invalidate();
      toast.success("Avaliação excluída");
    },
    onError: error => {
      toast.error(error.message);
    },
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-serif font-bold text-foreground">
            Avaliações
          </h1>
          <p className="text-muted-foreground">
            Gerencie as avaliações dos pacientes
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-0 elegant-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-yellow-100 flex items-center justify-center">
                  <Star className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Média Geral</p>
                  <div className="flex items-center gap-2">
                    <p className="text-2xl font-bold text-foreground">
                      {stats?.averageRating.toFixed(1) || "0.0"}
                    </p>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${star <= Math.round(stats?.averageRating || 0) ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 elegant-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Total de Avaliações
                  </p>
                  <p className="text-2xl font-bold text-foreground">
                    {stats?.totalReviews || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 elegant-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Aprovadas</p>
                  <p className="text-2xl font-bold text-foreground">
                    {stats?.approvedReviews || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reviews List */}
        <Card className="border-0 elegant-shadow">
          <CardHeader>
            <CardTitle>Todas as Avaliações</CardTitle>
            <CardDescription>
              Aprove ou rejeite avaliações para exibição no site
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Carregando avaliações...
              </div>
            ) : reviews && reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map(({ review, patient }) => (
                  <div
                    key={review.id}
                    className="p-4 rounded-lg border border-border bg-card hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map(star => (
                              <Star
                                key={star}
                                className={`w-5 h-5 ${star <= review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`}
                              />
                            ))}
                          </div>
                          <span className="text-sm font-medium">
                            {review.rating}/5
                          </span>

                          {review.isApproved ? (
                            <Badge
                              variant="default"
                              className="bg-blue-100 text-blue-700 hover:bg-blue-100"
                            >
                              Aprovada
                            </Badge>
                          ) : (
                            <Badge variant="secondary">Pendente</Badge>
                          )}

                          {!review.isPublic && (
                            <Badge
                              variant="outline"
                              className="text-muted-foreground"
                            >
                              Oculta
                            </Badge>
                          )}
                        </div>

                        {review.comment && (
                          <p className="text-muted-foreground mb-3 italic">
                            "{review.comment}"
                          </p>
                        )}

                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>
                            <strong>Paciente:</strong> {patient.name}
                          </span>
                          <span>
                            {new Date(review.createdAt).toLocaleDateString(
                              "pt-BR"
                            )}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {!review.isApproved ? (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            onClick={() =>
                              approveMutation.mutate({
                                id: review.id,
                                isApproved: true,
                              })
                            }
                            disabled={approveMutation.isPending}
                          >
                            <Check className="w-4 h-4 mr-1" />
                            Aprovar
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-orange-600 hover:text-orange-700 hover:bg-orange-50"
                            onClick={() =>
                              approveMutation.mutate({
                                id: review.id,
                                isApproved: false,
                              })
                            }
                            disabled={approveMutation.isPending}
                          >
                            <X className="w-4 h-4 mr-1" />
                            Reprovar
                          </Button>
                        )}

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() =>
                            togglePublicMutation.mutate({
                              id: review.id,
                              isPublic: !review.isPublic,
                            })
                          }
                          disabled={togglePublicMutation.isPending}
                        >
                          {review.isPublic ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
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
                                Excluir avaliação?
                              </AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação não pode ser desfeita. A avaliação
                                será permanentemente excluída.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() =>
                                  deleteMutation.mutate({ id: review.id })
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
              <div className="text-center py-8 text-muted-foreground">
                Nenhuma avaliação recebida ainda.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
