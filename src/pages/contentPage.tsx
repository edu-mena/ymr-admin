import { useState } from "react";
import { useAdminBlog } from "@/hooks/useAdminBlog";
import { useAdminContact } from "@/hooks/useAdminContact";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  FileText,
  Phone,
  HelpCircle,
  X,
  Save,
  ChevronLeft,
  ChevronRight,
  Eye,
  CalendarDays,
  Star,
  Mail,
  Globe,
  MapPin,
  MessageSquare,
} from "lucide-react";
import type { BlogPost, ContactRecord } from "@/services/adminApi";

// ============================================================================
// Helpers
// ============================================================================

const formatDate = (dateString?: string | null) => {
  if (!dateString) return "—";
  return new Date(dateString).toLocaleDateString("pt-AO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const slugify = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

/** Ícone contextual baseado no título do registo de contacto */
const contactIcon = (title: string | null) => {
  const t = (title ?? "").toLowerCase();
  if (t.includes("email"))                           return <Mail      className="h-4 w-4 text-muted-foreground" />;
  if (t.includes("telefone") || t.includes("phone")) return <Phone     className="h-4 w-4 text-muted-foreground" />;
  if (t.includes("site")    || t.includes("web"))    return <Globe     className="h-4 w-4 text-muted-foreground" />;
  if (t.includes("endere")  || t.includes("address"))return <MapPin    className="h-4 w-4 text-muted-foreground" />;
  return <MessageSquare className="h-4 w-4 text-muted-foreground" />;
};

/**
 * Normaliza o campo `details` (pode vir como string, string[] ou objecto)
 * para uma string legível na UI.
 */
const detailsToString = (details: ContactRecord["details"]): string => {
  if (!details) return "";
  if (typeof details === "string") return details;
  if (Array.isArray(details))      return details.join(", ");
  return JSON.stringify(details);
};

// ============================================================================
// Tipos de formulário internos
// Usamos tipos próprios para os formulários para não depender dos campos
// exactos da API nos controlled inputs.
// ============================================================================

interface BlogFormData {
  title:     string;
  slug:      string;
  excerpt:   string;
  content:   string;
  author:    string;
  category:  string;
  image:     string;       // campo real: BlogPost.image
  readTime:  string;       // campo real: BlogPost.readTime
  featured:  boolean;      // campo real: BlogPost.featured
  is_active: boolean;
  date:      string;       // campo real: BlogPost.date
}

interface ContactFormData {
  type:        "info" | "faq";
  title:       string;           // campo real: ContactRecord.title
  details:     string;           // campo real: ContactRecord.details (editado como string)
  description: string;           // campo real: ContactRecord.description
  icon:        string;           // campo real: ContactRecord.icon
  sort_order:  number;           // campo real: ContactRecord.sort_order
  is_active:   boolean;
}

const initialBlogForm: BlogFormData = {
  title:     "",
  slug:      "",
  excerpt:   "",
  content:   "",
  author:    "",
  category:  "",
  image:     "",
  readTime:  "",
  featured:  false,
  is_active: true,
  date:      new Date().toISOString().split("T")[0],
};

const initialContactForm: ContactFormData = {
  type:        "info",
  title:       "",
  details:     "",
  description: "",
  icon:        "",
  sort_order:  0,
  is_active:   true,
};

// ============================================================================
// Componente Principal
// ============================================================================

export default function ContentPage() {
  const [section, setSection] = useState<"blog" | "contact" | "faq">("blog");

  // --- Blog ---
  const blog = useAdminBlog();
  const [showBlogForm, setShowBlogForm] = useState(false);
  const [editPost, setEditPost]         = useState<BlogPost | null>(null);
  const [viewPost, setViewPost]         = useState<BlogPost | null>(null);
  const [blogForm, setBlogForm]         = useState<BlogFormData>(initialBlogForm);
  const [blogTab, setBlogTab]           = useState("content");
  const [deletingPost, setDeletingPost] = useState<BlogPost | null>(null);

  // --- Contacto / FAQ ---
  const contactInfo = useAdminContact("info");
  const contactFaq  = useAdminContact("faq");
  const activeContact = section === "faq" ? contactFaq : contactInfo;

  const [showContactForm, setShowContactForm]   = useState(false);
  const [editRecord, setEditRecord]             = useState<ContactRecord | null>(null);
  const [contactForm, setContactForm]           = useState<ContactFormData>(initialContactForm);
  const [deletingRecord, setDeletingRecord]     = useState<ContactRecord | null>(null);

  // ============================================================================
  // Blog — handlers
  // ============================================================================

  const handleBlogInput = <K extends keyof BlogFormData>(field: K, value: BlogFormData[K]) => {
    setBlogForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "title") next.slug = slugify(String(value));
      return next;
    });
  };

  const openNewPost = () => {
    setEditPost(null);
    setBlogForm(initialBlogForm);
    setBlogTab("content");
    setShowBlogForm(true);
  };

  const openEditPost = (post: BlogPost) => {
    setEditPost(post);
    setBlogForm({
      title:     post.title,
      slug:      post.slug,
      excerpt:   post.excerpt   ?? "",
      content:   post.content   ?? "",
      author:    post.author    ?? "",
      category:  post.category  ?? "",
      image:     post.image     ?? "",
      readTime:  post.readTime  ?? "",
      featured:  post.featured,
      is_active: post.is_active,
      date:      post.date      ?? new Date().toISOString().split("T")[0],
    });
    setBlogTab("content");
    setShowBlogForm(true);
  };

  const resetBlogForm = () => {
    setShowBlogForm(false);
    setEditPost(null);
    setBlogForm(initialBlogForm);
    setBlogTab("content");
  };

  const handleSavePost = async () => {
    if (editPost) {
      await blog.update(editPost.slug, blogForm as Partial<BlogPost>);
    } else {
      await blog.create(blogForm as Omit<BlogPost, "id">);
    }
    resetBlogForm();
  };

  const handleDeletePost = async () => {
    if (!deletingPost) return;
    await blog.remove(deletingPost.slug);
    setDeletingPost(null);
  };

  // ============================================================================
  // Contacto — handlers
  // ============================================================================

  const handleContactInput = <K extends keyof ContactFormData>(
    field: K, value: ContactFormData[K]
  ) => {
    setContactForm((prev) => ({ ...prev, [field]: value }));
  };

  const openNewRecord = () => {
    setEditRecord(null);
    setContactForm({ ...initialContactForm, type: section === "faq" ? "faq" : "info" });
    setShowContactForm(true);
  };

  const openEditRecord = (rec: ContactRecord) => {
    setEditRecord(rec);
    setContactForm({
      type:        rec.type,
      title:       rec.title       ?? "",
      details:     detailsToString(rec.details),
      description: rec.description ?? "",
      icon:        rec.icon        ?? "",
      sort_order:  rec.sort_order,
      is_active:   rec.is_active,
    });
    setShowContactForm(true);
  };

  const resetContactForm = () => {
    setShowContactForm(false);
    setEditRecord(null);
    setContactForm(initialContactForm);
  };

  const handleSaveRecord = async () => {
    // `details` é enviado como string; a API aceita string | string[] | Record
    const payload = { ...contactForm } as Partial<ContactRecord>;
    if (editRecord) {
      await activeContact.update(editRecord.slug, payload);
    } else {
      await activeContact.create(payload as Omit<ContactRecord, "id">);
    }
    resetContactForm();
  };

  const handleDeleteRecord = async () => {
    if (!deletingRecord) return;
    await activeContact.remove(deletingRecord.slug);
    setDeletingRecord(null);
  };

  // ============================================================================
  // Render — Blog
  // ============================================================================

  const renderBlog = () => {
    if (blog.loading) return <LoadingState label="artigos" />;
    if (blog.error)   return <ErrorState message={blog.error} onRetry={blog.reload} />;

    return (
      <>
        {/* Toolbar */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Pesquisar artigos..."
              value={blog.search}
              onChange={(e) => { blog.setSearch(e.target.value); blog.setPage(0); }}
            />
          </div>
          <Button onClick={openNewPost} className="gap-2">
            <Plus className="h-4 w-4" /> Novo Artigo
          </Button>
        </div>

        {/* Tabela */}
        <div className="table-container">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b bg-muted/30">
                  <th className="p-4 font-medium">Artigo</th>
                  <th className="p-4 font-medium">Categoria</th>
                  <th className="p-4 font-medium">Autor</th>
                  <th className="p-4 font-medium">Estado</th>
                  <th className="p-4 font-medium">Data</th>
                  <th className="p-4 font-medium">Acções</th>
                </tr>
              </thead>
              <tbody>
                {blog.posts.length > 0 ? (
                  blog.posts.map((post) => (
                    <tr
                      key={post.id}
                      className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                            <FileText className="h-5 w-5 text-muted-foreground" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium truncate max-w-[240px] flex items-center gap-1.5">
                              {post.title}
                              {post.featured && (
                                <Star className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500 shrink-0" />
                              )}
                            </p>
                            <p className="text-xs text-muted-foreground font-mono truncate max-w-[240px]">
                              /{post.slug}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground">{post.category || "—"}</td>
                      <td className="p-4 text-muted-foreground">{post.author   || "—"}</td>
                      <td className="p-4">
                        <Badge variant={post.is_active ? "default" : "secondary"}>
                          {post.is_active ? "Activo" : "Inactivo"}
                        </Badge>
                      </td>
                      <td className="p-4 text-muted-foreground text-xs">
                        <div className="flex items-center gap-1">
                          <CalendarDays className="h-3 w-3" />
                          {formatDate(post.date)}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8"
                            onClick={() => setViewPost(post)} title="Ver">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8"
                            onClick={() => openEditPost(post)} title="Editar">
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => setDeletingPost(post)} title="Eliminar">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground">
                      <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>Nenhum artigo encontrado</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Paginação */}
          <div className="flex items-center justify-between p-4 border-t">
            <p className="text-sm text-muted-foreground">
              {blog.total} artigo{blog.total !== 1 ? "s" : ""} no total
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm"
                disabled={blog.page === 0}
                onClick={() => blog.setPage(blog.page - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm">
                Página {blog.page + 1} de {Math.max(1, Math.ceil(blog.total / blog.limit))}
              </span>
              <Button variant="outline" size="sm"
                disabled={(blog.page + 1) * blog.limit >= blog.total}
                onClick={() => blog.setPage(blog.page + 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </>
    );
  };

  // ============================================================================
  // Render — Contacto / FAQ
  // ============================================================================

  const renderContact = () => {
    const { records, loading, error, reload } = activeContact;
    const isFaq = section === "faq";

    if (loading) return <LoadingState label={isFaq ? "perguntas frequentes" : "contactos"} />;
    if (error)   return <ErrorState message={error} onRetry={reload} />;

    return (
      <>
        {/* Toolbar */}
        <div className="flex items-center gap-3 mb-4">
          <p className="flex-1 text-sm text-muted-foreground">
            {records.length} registo{records.length !== 1 ? "s" : ""}
          </p>
          <Button onClick={openNewRecord} className="gap-2">
            <Plus className="h-4 w-4" />
            {isFaq ? "Nova Pergunta" : "Novo Contacto"}
          </Button>
        </div>

        {/* Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {records.length > 0 ? (
            records.map((rec) => (
              <div key={rec.id}
                className="flex items-start gap-3 p-4 rounded-xl border bg-card hover:bg-muted/20 transition-colors group">
                <span className="mt-0.5 shrink-0">
                  {isFaq
                    ? <HelpCircle className="h-5 w-5 text-primary" />
                    : contactIcon(rec.title)}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{rec.title || "—"}</p>
                  <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                    {detailsToString(rec.details) || rec.description || "—"}
                  </p>
                  {!rec.is_active && (
                    <Badge variant="secondary" className="mt-1 text-xs">Inactivo</Badge>
                  )}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <Button variant="ghost" size="icon" className="h-7 w-7"
                    onClick={() => openEditRecord(rec)} title="Editar">
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="ghost" size="icon"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    onClick={() => setDeletingRecord(rec)} title="Eliminar">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-2 p-8 text-center text-muted-foreground border rounded-xl">
              {isFaq
                ? <HelpCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                : <Phone className="h-8 w-8 mx-auto mb-2 opacity-50" />}
              <p>Nenhum registo encontrado</p>
            </div>
          )}
        </div>
      </>
    );
  };

  // ============================================================================
  // Render principal
  // ============================================================================

  return (
    <>
      {/* Header */}
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="page-title">Conteúdo</h1>
          <p className="page-subtitle">Gestão de blog, contactos e FAQ.</p>
        </div>
      </div>

      {/* Tabs de secção */}
      <Tabs value={section} onValueChange={(v) => setSection(v as typeof section)}>
        <TabsList className="mb-6">
          <TabsTrigger value="blog"    className="gap-2"><FileText   className="h-4 w-4" />Blog</TabsTrigger>
          <TabsTrigger value="contact" className="gap-2"><Phone      className="h-4 w-4" />Contactos</TabsTrigger>
          <TabsTrigger value="faq"     className="gap-2"><HelpCircle className="h-4 w-4" />FAQ</TabsTrigger>
        </TabsList>

        <TabsContent value="blog">{renderBlog()}</TabsContent>
        <TabsContent value="contact">{renderContact()}</TabsContent>
        <TabsContent value="faq">{renderContact()}</TabsContent>
      </Tabs>

      {/* ================================================================== */}
      {/* Modal — Ver Artigo                                                   */}
      {/* ================================================================== */}
      <Dialog open={!!viewPost} onOpenChange={() => setViewPost(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center gap-2">
              {viewPost?.title}
              {viewPost?.featured && <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />}
            </DialogTitle>
            <DialogDescription className="font-mono text-xs">/{viewPost?.slug}</DialogDescription>
          </DialogHeader>

          {viewPost && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant={viewPost.is_active ? "default" : "secondary"}>
                  {viewPost.is_active ? "Activo" : "Inactivo"}
                </Badge>
                {viewPost.category && <Badge variant="outline">{viewPost.category}</Badge>}
                {viewPost.author   && <Badge variant="outline">{viewPost.author}</Badge>}
                {viewPost.readTime && <Badge variant="outline">{viewPost.readTime}</Badge>}
              </div>

              {viewPost.excerpt && (
                <div className="p-3 bg-muted/40 rounded-lg text-sm text-muted-foreground italic">
                  {viewPost.excerpt}
                </div>
              )}

              {viewPost.content && (
                <div className="text-sm leading-relaxed whitespace-pre-wrap">
                  {viewPost.content}
                </div>
              )}

              <div className="flex justify-between text-xs text-muted-foreground pt-2 border-t">
                <span>Data: {formatDate(viewPost.date)}</span>
                <span>Actualizado: {formatDate(viewPost.updated_at)}</span>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setViewPost(null)}>
              <X className="h-4 w-4 mr-2" /> Fechar
            </Button>
            {viewPost && (
              <Button onClick={() => { setViewPost(null); openEditPost(viewPost); }}>
                <Pencil className="h-4 w-4 mr-2" /> Editar
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================================================================== */}
      {/* Modal — Formulário Blog                                              */}
      {/* ================================================================== */}
      <Dialog open={showBlogForm} onOpenChange={resetBlogForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {editPost ? "Editar Artigo" : "Novo Artigo"}
            </DialogTitle>
          </DialogHeader>

          <Tabs value={blogTab} onValueChange={setBlogTab}>
            <TabsList className="w-full">
              <TabsTrigger value="content" className="flex-1">Conteúdo</TabsTrigger>
              <TabsTrigger value="meta"    className="flex-1">Meta & Publicação</TabsTrigger>
            </TabsList>

            {/* Tab: Conteúdo */}
            <TabsContent value="content" className="space-y-4 pt-4">
              <div>
                <Label>Título *</Label>
                <Input
                  value={blogForm.title}
                  onChange={(e) => handleBlogInput("title", e.target.value)}
                  placeholder="Título do artigo"
                />
              </div>
              <div>
                <Label>Slug</Label>
                <Input
                  value={blogForm.slug}
                  onChange={(e) => handleBlogInput("slug", e.target.value)}
                  placeholder="url-do-artigo"
                  className="font-mono text-sm"
                />
              </div>
              <div>
                <Label>Resumo / Excerpt</Label>
                <Textarea
                  value={blogForm.excerpt}
                  onChange={(e) => handleBlogInput("excerpt", e.target.value)}
                  placeholder="Breve descrição do artigo..."
                  className="min-h-[80px]"
                />
              </div>
              <div>
                <Label>Conteúdo</Label>
                <Textarea
                  value={blogForm.content}
                  onChange={(e) => handleBlogInput("content", e.target.value)}
                  placeholder="Corpo do artigo..."
                  className="min-h-[200px]"
                />
              </div>
            </TabsContent>

            {/* Tab: Meta & Publicação */}
            <TabsContent value="meta" className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Autor</Label>
                  <Input
                    value={blogForm.author}
                    onChange={(e) => handleBlogInput("author", e.target.value)}
                    placeholder="Nome do autor"
                  />
                </div>
                <div>
                  <Label>Categoria</Label>
                  <Input
                    value={blogForm.category}
                    onChange={(e) => handleBlogInput("category", e.target.value)}
                    placeholder="Tecnologia, Notícias..."
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Data</Label>
                  <Input
                    type="date"
                    value={blogForm.date}
                    onChange={(e) => handleBlogInput("date", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Tempo de leitura</Label>
                  <Input
                    value={blogForm.readTime}
                    onChange={(e) => handleBlogInput("readTime", e.target.value)}
                    placeholder="5 min"
                  />
                </div>
              </div>
              <div>
                <Label>Imagem de Capa (URL)</Label>
                <Input
                  value={blogForm.image}
                  onChange={(e) => handleBlogInput("image", e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Estado</Label>
                  <Select
                    value={blogForm.is_active ? "active" : "inactive"}
                    onValueChange={(v) => handleBlogInput("is_active", v === "active")}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Activo</SelectItem>
                      <SelectItem value="inactive">Inactivo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Destaque</Label>
                  <Select
                    value={blogForm.featured ? "yes" : "no"}
                    onValueChange={(v) => handleBlogInput("featured", v === "yes")}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="yes">Sim</SelectItem>
                      <SelectItem value="no">Não</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter className="pt-4 border-t">
            <Button variant="outline" onClick={resetBlogForm}>
              <X className="h-4 w-4 mr-2" /> Cancelar
            </Button>
            <Button onClick={handleSavePost}>
              <Save className="h-4 w-4 mr-2" />
              {editPost ? "Actualizar" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================================================================== */}
      {/* Modal — Confirmar eliminação de artigo                              */}
      {/* ================================================================== */}
      <Dialog open={!!deletingPost} onOpenChange={() => setDeletingPost(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Eliminar artigo?</DialogTitle>
            <DialogDescription>
              "<span className="font-medium">{deletingPost?.title}</span>" será eliminado permanentemente.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingPost(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDeletePost}>
              <Trash2 className="h-4 w-4 mr-2" /> Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================================================================== */}
      {/* Modal — Formulário Contacto / FAQ                                   */}
      {/* ================================================================== */}
      <Dialog open={showContactForm} onOpenChange={resetContactForm}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {editRecord
                ? section === "faq" ? "Editar Pergunta"  : "Editar Contacto"
                : section === "faq" ? "Nova Pergunta"    : "Novo Contacto"}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div>
              <Label>{section === "faq" ? "Pergunta" : "Título"}</Label>
              <Input
                value={contactForm.title}
                onChange={(e) => handleContactInput("title", e.target.value)}
                placeholder={section === "faq"
                  ? "Qual é o horário de funcionamento?"
                  : "Email, Telefone..."}
              />
            </div>
            <div>
              <Label>{section === "faq" ? "Resposta" : "Detalhe / Valor"}</Label>
              <Textarea
                value={contactForm.details}
                onChange={(e) => handleContactInput("details", e.target.value)}
                placeholder={section === "faq"
                  ? "Funciona de segunda a sexta..."
                  : "info@empresa.ao"}
                className="min-h-[100px]"
              />
            </div>
            <div>
              <Label>Descrição <span className="text-muted-foreground text-xs">(opcional)</span></Label>
              <Input
                value={contactForm.description}
                onChange={(e) => handleContactInput("description", e.target.value)}
                placeholder="Texto auxiliar..."
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Ícone</Label>
                <Input
                  value={contactForm.icon}
                  onChange={(e) => handleContactInput("icon", e.target.value)}
                  placeholder="phone, mail..."
                />
              </div>
              <div>
                <Label>Ordem</Label>
                <Input
                  type="number"
                  value={contactForm.sort_order}
                  onChange={(e) => handleContactInput("sort_order", parseInt(e.target.value) || 0)}
                />
              </div>
              <div>
                <Label>Estado</Label>
                <Select
                  value={contactForm.is_active ? "active" : "inactive"}
                  onValueChange={(v) => handleContactInput("is_active", v === "active")}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Activo</SelectItem>
                    <SelectItem value="inactive">Inactivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t">
            <Button variant="outline" onClick={resetContactForm}>
              <X className="h-4 w-4 mr-2" /> Cancelar
            </Button>
            <Button onClick={handleSaveRecord}>
              <Save className="h-4 w-4 mr-2" />
              {editRecord ? "Actualizar" : "Guardar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ================================================================== */}
      {/* Modal — Confirmar eliminação de contacto / FAQ                      */}
      {/* ================================================================== */}
      <Dialog open={!!deletingRecord} onOpenChange={() => setDeletingRecord(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Eliminar registo?</DialogTitle>
            <DialogDescription>
              "<span className="font-medium">{deletingRecord?.title}</span>" será eliminado permanentemente.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeletingRecord(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={handleDeleteRecord}>
              <Trash2 className="h-4 w-4 mr-2" /> Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ============================================================================
// Sub-componentes de estado
// ============================================================================

function LoadingState({ label }: { label: string }) {
  return (
    <div className="min-h-[300px] flex items-center justify-center text-muted-foreground">
      <Loader2 className="h-6 w-6 animate-spin mr-3" />
      <span>A carregar {label}...</span>
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Alert variant="destructive" className="max-w-md mx-auto mt-8">
      <AlertCircle className="h-4 w-4" />
      <AlertDescription className="flex items-center justify-between">
        <span>{message}</span>
        <Button variant="outline" size="sm" onClick={onRetry} className="ml-4">
          Tentar novamente
        </Button>
      </AlertDescription>
    </Alert>
  );
}