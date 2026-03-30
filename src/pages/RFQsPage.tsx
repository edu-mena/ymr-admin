import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Eye,
  Paperclip,
  Send,
  Upload,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  FileText,
  RefreshCw,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  X,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import { getRFQs, getRFQDetails, updateRFQStatus, replyToRFQ } from "@/services/adminApi";
import { useSearch } from "@/context/SearchContext";

// ============================================================================
// Types
// ============================================================================

interface RFQItem {
  id: string;
  product_id: string;
  product_name: string;
  product_code?: string;
  quantity: number;
  notes?: string;
}

interface RFQ {
  id: string;
  code?: string;
  name?: string; // backend devolve "name" em vez de "code"
  user_id: string;
  user_name?: string;
  user_email?: string;
  user_company?: string;
  user_phone?: string;
  status: string;
  message?: string;
  admin_reply?: string;
  created_at: string;
  updated_at?: string;
  items?: RFQItem[];
  items_count?: number;
  attachments?: { name: string; url: string }[];
}

interface ToastMsg {
  id: number;
  type: "success" | "error" | "warning";
  text: string;
}

// ============================================================================
// Status mapping — backend usa: active | submitted | quoted | completed | cancelled
// Exibimos labels amigáveis em português/inglês
// ============================================================================

const BACKEND_STATUSES = ["active", "submitted", "quoted", "completed", "cancelled"];

const STATUS_OPTIONS = [
  { value: "all",       label: "All Statuses" },
  { value: "active",    label: "Active" },
  { value: "submitted", label: "Submitted" },
  { value: "quoted",    label: "Quoted" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const statusIcons: Record<string, React.ElementType> = {
  active:    Clock,
  submitted: Eye,
  quoted:    FileText,
  completed: CheckCircle2,
  cancelled: XCircle,
};

// ============================================================================
// Helpers
// ============================================================================

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString("pt-AO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const getRFQCode = (rfq: RFQ) => rfq.code || rfq.name || rfq.id.slice(0, 8).toUpperCase();

// ============================================================================
// Toast component
// ============================================================================

function Toast({ msg, onClose }: { msg: ToastMsg; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  const colors = {
    success: "bg-green-50 border-green-200 text-green-800",
    error:   "bg-red-50 border-red-200 text-red-800",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
  };
  const icons = {
    success: <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />,
    error:   <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />,
    warning: <AlertTriangle className="h-4 w-4 text-yellow-600 shrink-0" />,
  };

  return (
    <div className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-lg text-sm ${colors[msg.type]}`}>
      {icons[msg.type]}
      <span className="flex-1">{msg.text}</span>
      <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100">
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ============================================================================
// Component
// ============================================================================

export default function RFQsPage() {
  const queryClient = useQueryClient();
  const { query } = useSearch();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [debouncedQuery, setDebouncedQuery]   = useState("");
  const [selectedRFQ, setSelectedRFQ]         = useState<RFQ | null>(null);
  const [replyText, setReplyText]             = useState("");
  const [page, setPage]                       = useState(1);
  const [statusFilter, setStatusFilter]       = useState("all");
  const [attachedFile, setAttachedFile]       = useState<File | null>(null);
  const [uploadingFile, setUploadingFile]     = useState(false);
  const [toasts, setToasts]                   = useState<ToastMsg[]>([]);

  const perPage = 20;

  const addToast = (type: ToastMsg["type"], text: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, text }]);
  };

  const removeToast = (id: number) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  useEffect(() => {
    const h = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(h);
  }, [query]);

  useEffect(() => { setPage(1); }, [debouncedQuery, statusFilter]);

  // ── Queries ────────────────────────────────────────────────────────────────

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["adminRFQs", page, debouncedQuery, statusFilter],
    queryFn: () =>
      getRFQs(
        perPage,
        (page - 1) * perPage,
        debouncedQuery || undefined,
        statusFilter === "all" ? undefined : statusFilter
      ),
    retry: 2,
  });

  const { data: detailsQuery, isLoading: detailsLoading } = useQuery({
    queryKey: ["rfqDetails", selectedRFQ?.id],
    queryFn: () => (selectedRFQ ? getRFQDetails(selectedRFQ.id) : null),
    enabled: !!selectedRFQ,
  });

  // Sincroniza detalhes carregados no selectedRFQ
  useEffect(() => {
    if (detailsQuery?.data) {
      setSelectedRFQ(detailsQuery.data as RFQ);
    }
  }, [detailsQuery]);

  // ── Mutations ─────────────────────────────────────────────────────────────

  const replyMutation = useMutation({
    mutationFn: ({ rfqId, message, attachments }: { rfqId: string; message: string; attachments?: any[] }) =>
      replyToRFQ(rfqId, message, attachments),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminRFQs"] });
      queryClient.invalidateQueries({ queryKey: ["rfqDetails"] });
      setReplyText("");
      setAttachedFile(null);
      addToast("success", "Reply sent successfully.");
    },
    onError: (err: Error) => {
      addToast("error", `Failed to send reply: ${err.message}`);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ rfqId, status }: { rfqId: string; status: string }) =>
      updateRFQStatus(rfqId, status),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["adminRFQs"] });
      queryClient.invalidateQueries({ queryKey: ["rfqDetails"] });
      // Optimistic update on selectedRFQ
      if (selectedRFQ) {
        setSelectedRFQ((prev) => prev ? { ...prev, status: vars.status } : prev);
      }
      addToast("success", "Status updated successfully.");
    },
    onError: (err: Error) => {
      addToast("error", `Failed to update status: ${err.message}`);
    },
  });

  // ── File upload helper ─────────────────────────────────────────────────────
  // Converte o ficheiro para base64 e envia como attachment no corpo JSON.
  // Se o teu backend suportar upload multipart no futuro, substitui apenas aqui.

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const MAX_MB = 10;
    if (file.size > MAX_MB * 1024 * 1024) {
      addToast("warning", `File too large. Maximum is ${MAX_MB} MB.`);
      e.target.value = "";
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (!allowedTypes.includes(file.type)) {
      addToast("warning", "Only PDF, Excel and Word files are accepted.");
      e.target.value = "";
      return;
    }

    setAttachedFile(file);
  };

  const handleSendReply = async () => {
    if (!selectedRFQ || (!replyText.trim() && !attachedFile)) return;

    let attachments: { name: string; data: string; type: string }[] | undefined;

    if (attachedFile) {
      setUploadingFile(true);
      try {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = (reader.result as string).split(",")[1]; // strip data:...;base64,
            resolve(result);
          };
          reader.onerror = reject;
          reader.readAsDataURL(attachedFile);
        });
        attachments = [{ name: attachedFile.name, data: base64, type: attachedFile.type }];
      } catch {
        addToast("error", "Failed to read file. Please try again.");
        setUploadingFile(false);
        return;
      }
      setUploadingFile(false);
    }

    replyMutation.mutate({
      rfqId: selectedRFQ.id,
      message: replyText,
      attachments,
    });
  };

  // ── Derived ───────────────────────────────────────────────────────────────

  const rfqs        = data?.data || [];
  const totalRFQs   = data?.pagination?.total || 0;
  const totalPages  = Math.ceil(totalRFQs / perPage);
  const displayRFQ  = selectedRFQ;
  const isSending   = replyMutation.isPending || uploadingFile;

  // ── Loading / Error ────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading RFQs...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <AlertCircle className="h-8 w-8 text-destructive" />
        <span className="ml-3 text-destructive">
          Error: {(error as Error).message}
        </span>
        <Button variant="outline" size="sm" onClick={() => refetch()} className="ml-4">
          <RefreshCw className="h-4 w-4 mr-2" />
          Retry
        </Button>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      {/* Toast stack */}
      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-80">
        {toasts.map((t) => (
          <Toast key={t.id} msg={t} onClose={() => removeToast(t.id)} />
        ))}
      </div>

      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">RFQs</h1>
          <p className="page-subtitle">Manage and respond to quotation requests.</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-44 h-9">
              <Filter className="h-3.5 w-3.5 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="h-9">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b bg-muted/30">
                <th className="p-4 font-medium">RFQ</th>
                <th className="p-4 font-medium">Customer</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Products</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rfqs.length > 0 ? (
                rfqs.map((rfq: RFQ) => {
                  const StatusIcon = statusIcons[rfq.status] ?? FileText;
                  const isNew = rfq.status === "submitted" || rfq.status === "active";
                  return (
                    <tr
                      key={rfq.id}
                      className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          {isNew && (
                            <span className="w-2 h-2 rounded-full bg-primary shrink-0 animate-pulse" />
                          )}
                          <span className="font-mono font-semibold text-xs">
                            {getRFQCode(rfq)}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="font-medium">
                          {rfq.user_name || rfq.user_email || "—"}
                        </p>
                        {rfq.user_company && (
                          <p className="text-xs text-muted-foreground">
                            {rfq.user_company}
                          </p>
                        )}
                      </td>
                      <td className="p-4 text-muted-foreground text-xs">
                        {formatDate(rfq.created_at)}
                      </td>
                      <td className="p-4">
                        <span className="text-xs text-muted-foreground">
                          {/* A listagem devolve items_count; detalhes devolvem items[] */}
                          {(rfq as any).items_count != null
                            ? `${(rfq as any).items_count} product${(rfq as any).items_count !== 1 ? "s" : ""}`
                            : rfq.items?.length
                            ? `${rfq.items.length} product${rfq.items.length > 1 ? "s" : ""}`
                            : "—"}
                        </span>
                      </td>
                      <td className="p-4">
                        <StatusBadge status={rfq.status} />
                      </td>
                      <td className="p-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedRFQ(rfq);
                            setReplyText("");
                            setAttachedFile(null);
                          }}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-muted-foreground">
                    <FileText className="h-10 w-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No RFQs found</p>
                    {debouncedQuery && (
                      <p className="text-xs mt-1">
                        No results for <strong>&ldquo;{debouncedQuery}&rdquo;</strong>
                      </p>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between p-4 border-t">
          <p className="text-sm text-muted-foreground">
            Showing {rfqs.length} of {totalRFQs} RFQs
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm px-1">
              Page {page} of {totalPages || 1}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* ── RFQ Detail Dialog ─────────────────────────────────────────────── */}
      <Dialog
        open={!!selectedRFQ}
        onOpenChange={() => {
          setSelectedRFQ(null);
          setReplyText("");
          setAttachedFile(null);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center gap-3">
              <span>RFQ {displayRFQ ? getRFQCode(displayRFQ) : ""}</span>
              {displayRFQ?.status && <StatusBadge status={displayRFQ.status} />}
            </DialogTitle>
            <DialogDescription>
              Quotation request details and response
            </DialogDescription>
          </DialogHeader>

          {detailsLoading && !displayRFQ?.items ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : displayRFQ ? (
            <div className="space-y-5">

              {/* ── Customer info ── */}
              <div className="flex items-start justify-between p-4 bg-muted/30 rounded-xl">
                <div>
                  <p className="font-semibold">{displayRFQ.user_name || "—"}</p>
                  <p className="text-sm text-muted-foreground">{displayRFQ.user_email}</p>
                  {displayRFQ.user_company && (
                    <p className="text-xs text-muted-foreground mt-0.5">{displayRFQ.user_company}</p>
                  )}
                  {displayRFQ.user_phone && (
                    <p className="text-xs text-muted-foreground">{displayRFQ.user_phone}</p>
                  )}
                </div>
                <p className="text-xs text-muted-foreground whitespace-nowrap">
                  {formatDate(displayRFQ.created_at)}
                </p>
              </div>

              {/* ── Change status ── */}
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium shrink-0">Change status:</span>
                <Select
                  value={displayRFQ.status}
                  onValueChange={(v) =>
                    updateStatusMutation.mutate({ rfqId: displayRFQ.id, status: v })
                  }
                  disabled={updateStatusMutation.isPending}
                >
                  <SelectTrigger className="flex-1 h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BACKEND_STATUSES.map((s) => {
                      const label = STATUS_OPTIONS.find((o) => o.value === s)?.label ?? s;
                      return (
                        <SelectItem key={s} value={s}>
                          {label}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                {updateStatusMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0" />
                )}
              </div>

              {/* ── Requested products ── */}
              {displayRFQ.items && displayRFQ.items.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold mb-2">Requested Products</h4>
                  <div className="space-y-2">
                    {displayRFQ.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/30 text-sm"
                      >
                        <div>
                          <span className="font-medium">{item.product_name}</span>
                          {item.product_code && (
                            <span className="ml-2 text-xs text-muted-foreground font-mono">
                              [{item.product_code}]
                            </span>
                          )}
                          {item.notes && (
                            <p className="text-xs text-muted-foreground mt-0.5">{item.notes}</p>
                          )}
                        </div>
                        <Badge variant="secondary" className="shrink-0">
                          Qty: {item.quantity}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Customer message ── */}
              {displayRFQ.message && (
                <div className="bg-muted/30 rounded-xl p-4">
                  <h4 className="text-sm font-semibold mb-2">Customer Message</h4>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {displayRFQ.message}
                  </p>
                </div>
              )}

              {/* ── Previous admin reply ── */}
              {displayRFQ.admin_reply && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                  <h4 className="text-sm font-semibold mb-2 text-primary">Previous Reply</h4>
                  <p className="text-sm whitespace-pre-wrap">{displayRFQ.admin_reply}</p>
                </div>
              )}

              {/* ── Attachments (from customer) ── */}
              <div>
                <h4 className="text-sm font-semibold mb-2">
                  Attachments {displayRFQ.attachments?.length ? `(${displayRFQ.attachments.length})` : ""}
                </h4>
                {displayRFQ.attachments && displayRFQ.attachments.length > 0 ? (
                  <div className="space-y-2">
                    {displayRFQ.attachments.map((att) => (
                      <a
                        key={att.url}
                        href={att.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-primary hover:underline p-3 border rounded-lg"
                      >
                        <Paperclip className="h-4 w-4 shrink-0" />
                        {att.name}
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground p-3 border border-dashed rounded-lg">
                    <Paperclip className="h-4 w-4" />
                    <span>No attachments from customer</span>
                  </div>
                )}
              </div>

              {/* ── Reply box ── */}
              <div className="border-t pt-4 space-y-3">
                <h4 className="text-sm font-semibold">Reply to Customer</h4>

                <Textarea
                  placeholder="Type your response, quote details, pricing…"
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  disabled={isSending}
                />

                {/* Attached file preview */}
                {attachedFile && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-muted/30 rounded-lg text-sm">
                    <FileText className="h-4 w-4 text-primary shrink-0" />
                    <span className="flex-1 truncate">{attachedFile.name}</span>
                    <span className="text-xs text-muted-foreground shrink-0">
                      {(attachedFile.size / 1024).toFixed(0)} KB
                    </span>
                    <button
                      onClick={() => {
                        setAttachedFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="ml-1 text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between">
                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.xls,.xlsx,.doc,.docx"
                    className="hidden"
                    onChange={handleFileSelect}
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                    disabled={isSending}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {attachedFile ? "Change File" : "Attach File (PDF/Excel)"}
                  </Button>

                  <Button
                    size="sm"
                    className="gap-1.5"
                    disabled={(!replyText.trim() && !attachedFile) || isSending}
                    onClick={handleSendReply}
                  >
                    {isSending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5" />
                    )}
                    {isSending ? "Sending…" : "Send Response"}
                  </Button>
                </div>
              </div>
            </div>
          ) : null}

          <DialogFooter className="pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedRFQ(null);
                setReplyText("");
                setAttachedFile(null);
              }}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}