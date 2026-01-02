import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import {
  Search,
  Plus,
  Edit,
  Trash2,
  Eye,
  FileText,
  Calendar,
  Loader2,
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

type PostForm = {
  title: string;
  content: string;
  excerpt: string;
  coverImage: string;
  category: string;
  tags: string;
  status: "draft" | "published";
};

const initialForm: PostForm = {
  title: "",
  content: "",
  excerpt: "",
  coverImage: "",
  category: "",
  tags: "",
  status: "draft",
};

export default function AdminBlog() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [form, setForm] = useState<PostForm>(initialForm);

  const utils = trpc.useUtils();
  const { data: posts, isLoading } = trpc.blog.getAll.useQuery();

  const createPost = trpc.blog.create.useMutation({
    onSuccess: () => {
      utils.blog.getAll.invalidate();
      setIsDialogOpen(false);
      setForm(initialForm);
      toast.success("Artigo criado com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao criar artigo");
    },
  });

  const updatePost = trpc.blog.update.useMutation({
    onSuccess: () => {
      utils.blog.getAll.invalidate();
      setIsDialogOpen(false);
      setEditingId(null);
      setForm(initialForm);
      toast.success("Artigo atualizado com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao atualizar artigo");
    },
  });

  const deletePost = trpc.blog.delete.useMutation({
    onSuccess: () => {
      utils.blog.getAll.invalidate();
      setDeleteId(null);
      toast.success("Artigo excluído com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao excluir artigo");
    },
  });

  const filteredPosts =
    posts?.filter(post => {
      const matchesSearch =
        !searchTerm ||
        post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        post.category?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    }) || [];

  const handleEdit = (post: NonNullable<typeof posts>[0]) => {
    setEditingId(post.id);
    setForm({
      title: post.title,
      content: post.content,
      excerpt: post.excerpt || "",
      coverImage: post.coverImage || "",
      category: post.category || "",
      tags: post.tags || "",
      status: post.status,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!form.title || !form.content) {
      toast.error("Título e conteúdo são obrigatórios");
      return;
    }

    if (editingId) {
      updatePost.mutate({
        id: editingId,
        ...form,
      });
    } else {
      createPost.mutate(form);
    }
  };

  const handleClose = () => {
    setIsDialogOpen(false);
    setEditingId(null);
    setForm(initialForm);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">
            Blog
          </h1>
          <p className="text-muted-foreground">Gerencie seus artigos médicos</p>
        </div>
        <Button
          onClick={() => setIsDialogOpen(true)}
          className="gradient-primary text-white border-0"
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Artigo
        </Button>
      </div>

      {/* Search */}
      <Card className="border-0 elegant-shadow">
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por título ou categoria..."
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
              Carregando artigos...
            </div>
          ) : filteredPosts.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Título</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Views</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPosts.map(post => (
                    <TableRow key={post.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {post.coverImage ? (
                            <img
                              src={post.coverImage}
                              alt={post.title}
                              className="w-10 h-10 rounded object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded bg-primary/10 flex items-center justify-center">
                              <FileText className="w-5 h-5 text-primary" />
                            </div>
                          )}
                          <div>
                            <p className="font-medium line-clamp-1">
                              {post.title}
                            </p>
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {post.excerpt || "Sem resumo"}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {post.category ? (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
                            {post.category}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${
                            post.status === "published"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {post.status === "published"
                            ? "Publicado"
                            : "Rascunho"}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Eye className="w-3 h-3" />
                          {post.viewCount}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-muted-foreground text-sm">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(post.createdAt), "dd/MM/yy", {
                            locale: ptBR,
                          })}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {post.status === "published" && (
                            <a
                              href={`/blog/${post.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button variant="ghost" size="sm">
                                <Eye className="w-4 h-4" />
                              </Button>
                            </a>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(post)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setDeleteId(post.id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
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
              <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>Nenhum artigo encontrado</p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => setIsDialogOpen(true)}
              >
                <Plus className="w-4 h-4 mr-2" />
                Criar primeiro artigo
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-serif">
              {editingId ? "Editar Artigo" : "Novo Artigo"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                value={form.title}
                onChange={e =>
                  setForm(prev => ({ ...prev, title: e.target.value }))
                }
                placeholder="Título do artigo"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Categoria</Label>
                <Input
                  id="category"
                  value={form.category}
                  onChange={e =>
                    setForm(prev => ({ ...prev, category: e.target.value }))
                  }
                  placeholder="Ex: Saúde, Bem-estar"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={form.status}
                  onValueChange={v =>
                    setForm(prev => ({
                      ...prev,
                      status: v as "draft" | "published",
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Rascunho</SelectItem>
                    <SelectItem value="published">Publicado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="coverImage">URL da Imagem de Capa</Label>
              <Input
                id="coverImage"
                value={form.coverImage}
                onChange={e =>
                  setForm(prev => ({ ...prev, coverImage: e.target.value }))
                }
                placeholder="https://..."
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="excerpt">Resumo</Label>
              <Textarea
                id="excerpt"
                value={form.excerpt}
                onChange={e =>
                  setForm(prev => ({ ...prev, excerpt: e.target.value }))
                }
                placeholder="Breve descrição do artigo..."
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Conteúdo * (Markdown)</Label>
              <Textarea
                id="content"
                value={form.content}
                onChange={e =>
                  setForm(prev => ({ ...prev, content: e.target.value }))
                }
                placeholder="Escreva o conteúdo do artigo em Markdown..."
                rows={12}
                className="font-mono text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (JSON array)</Label>
              <Input
                id="tags"
                value={form.tags}
                onChange={e =>
                  setForm(prev => ({ ...prev, tags: e.target.value }))
                }
                placeholder='["saude", "telemedicina"]'
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createPost.isPending || updatePost.isPending}
              className="gradient-primary text-white border-0"
            >
              {(createPost.isPending || updatePost.isPending) && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              {editingId ? "Salvar" : "Criar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir artigo?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. O artigo será permanentemente
              excluído.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deletePost.mutate({ id: deleteId })}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
