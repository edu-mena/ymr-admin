import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  AlertCircle,
  Send,
  RefreshCw,
  Inbox,
  Search,
  ChevronLeft,
  Circle,
  CheckCheck,
  MailOpen,
  Trash2,
  Archive,
} from "lucide-react";
import {
  getMessages,
  getMessageThread,
  replyToMessage,
  markMessageRead,
  deleteMessage,
} from "@/services/adminApi";
import { useSearch } from "@/context/SearchContext";
import { cn } from "@/lib/utils";

// ============================================================================
// Types
// ============================================================================

interface Message {
  id: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  user_avatar?: string;
  subject: string;
  body: string;
  is_read: boolean;
  is_admin_reply: boolean;
  parent_id?: string | null;
  created_at: string;
  replies?: Message[];
}

// ============================================================================
// Helpers
// ============================================================================

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0)
    return date.toLocaleTimeString("pt-AO", { hour: "2-digit", minute: "2-digit" });
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7)
    return date.toLocaleDateString("pt-AO", { weekday: "short" });
  return date.toLocaleDateString("pt-AO", { day: "2-digit", month: "short" });
};

const getInitials = (name?: string, email?: string) => {
  if (name) return name.charAt(0).toUpperCase();
  if (email) return email.charAt(0).toUpperCase();
  return "?";
};

// ============================================================================
// Component
// ============================================================================

export default function MessagesPage() {
  const queryClient = useQueryClient();
  const { query } = useSearch();

  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [replyText, setReplyText] = useState("");
  const [filterUnread, setFilterUnread] = useState(false);
  const [page, setPage] = useState(1);
  const threadEndRef = useRef<HTMLDivElement>(null);

  const perPage = 30;

  useEffect(() => {
    const h = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(h);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, filterUnread]);

  // Scroll to bottom when thread opens/updates
  useEffect(() => {
    if (selectedMessage) {
      setTimeout(() => {
        threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, [selectedMessage]);

  // ── Queries ────────────────────────────────────────────────────────────────

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["adminMessages", page, debouncedQuery, filterUnread],
    queryFn: () =>
      getMessages(
        perPage,
        (page - 1) * perPage,
        debouncedQuery || undefined,
        filterUnread ? false : undefined // is_read = false → unread only
      ),
    retry: 2,
    refetchInterval: 30000,
  });

  const { data: threadQuery, isLoading: threadLoading } = useQuery({
    queryKey: ["messageThread", selectedMessage?.id],
    queryFn: () =>
      selectedMessage ? getMessageThread(selectedMessage.id) : null,
    enabled: !!selectedMessage,
  });

  useEffect(() => {
    if (threadQuery?.data) {
      setSelectedMessage((prev) =>
        prev ? { ...prev, ...threadQuery.data } : threadQuery.data
      );
    }
  }, [threadQuery]);

  // ── Mutations ─────────────────────────────────────────────────────────────

  const replyMutation = useMutation({
    mutationFn: ({ messageId, body }: { messageId: string; body: string }) =>
      replyToMessage(messageId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminMessages"] });
      queryClient.invalidateQueries({ queryKey: ["messageThread"] });
      setReplyText("");
    },
  });

  const markReadMutation = useMutation({
    mutationFn: (messageId: string) => markMessageRead(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminMessages"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (messageId: string) => deleteMessage(messageId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminMessages"] });
      setSelectedMessage(null);
    },
  });

  // ── Derived ───────────────────────────────────────────────────────────────

  const messages: Message[] = data?.data || [];
  const totalMessages = data?.pagination?.total || 0;
  const unreadCount = messages.filter((m) => !m.is_read).length;
  const totalPages = Math.ceil(totalMessages / perPage);

  const handleSelectMessage = (msg: Message) => {
    setSelectedMessage(msg);
    setReplyText("");
    if (!msg.is_read) {
      markReadMutation.mutate(msg.id);
    }
  };

  // ── Loading / Error ────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading messages...</span>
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
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title flex items-center gap-3">
            Messages
            {unreadCount > 0 && (
              <Badge className="gradient-primary text-primary-foreground border-0 text-xs">
                {unreadCount} unread
              </Badge>
            )}
          </h1>
          <p className="page-subtitle">
            Customer messages and support requests.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant={filterUnread ? "default" : "outline"}
            size="sm"
            onClick={() => setFilterUnread((v) => !v)}
            className="h-9"
          >
            <MailOpen className="h-4 w-4 mr-2" />
            {filterUnread ? "Show All" : "Unread Only"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="h-9">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Split layout */}
      <div className="flex gap-4 h-[calc(100vh-220px)] min-h-[500px]">
        {/* Left: Message list */}
        <div
          className={cn(
            "flex flex-col border rounded-2xl bg-card overflow-hidden transition-all",
            selectedMessage ? "w-80 shrink-0 hidden lg:flex" : "flex-1"
          )}
        >
          {/* List header */}
          <div className="p-4 border-b flex items-center justify-between shrink-0">
            <span className="text-sm font-medium text-muted-foreground">
              {totalMessages} messages
            </span>
          </div>

          {/* Messages */}
          <div className="overflow-y-auto flex-1">
            {messages.length > 0 ? (
              messages.map((msg) => (
                <button
                  key={msg.id}
                  onClick={() => handleSelectMessage(msg)}
                  className={cn(
                    "w-full text-left px-4 py-3 border-b border-border/50 hover:bg-muted/40 transition-colors",
                    selectedMessage?.id === msg.id && "bg-muted/60",
                    !msg.is_read && "bg-primary/5"
                  )}
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden">
                      {msg.user_avatar ? (
                        <img
                          src={msg.user_avatar}
                          alt={msg.user_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        getInitials(msg.user_name, msg.user_email)
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "text-sm truncate",
                            !msg.is_read ? "font-semibold" : "font-medium"
                          )}
                        >
                          {msg.user_name || msg.user_email || "Unknown"}
                        </span>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {formatDate(msg.created_at)}
                        </span>
                      </div>
                      <p
                        className={cn(
                          "text-xs truncate mt-0.5",
                          !msg.is_read
                            ? "text-foreground font-medium"
                            : "text-muted-foreground"
                        )}
                      >
                        {msg.subject}
                      </p>
                      <p className="text-xs text-muted-foreground truncate mt-0.5">
                        {msg.body}
                      </p>
                    </div>
                    {!msg.is_read && (
                      <Circle className="h-2 w-2 fill-primary text-primary shrink-0 mt-1" />
                    )}
                  </div>
                </button>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
                <Inbox className="h-8 w-8 mb-2 opacity-40" />
                <p className="text-sm">
                  {filterUnread ? "No unread messages" : "No messages found"}
                </p>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-3 border-t flex items-center justify-between shrink-0">
              <Button
                variant="ghost"
                size="sm"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs text-muted-foreground">
                {page} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                <ChevronLeft className="h-4 w-4 rotate-180" />
              </Button>
            </div>
          )}
        </div>

        {/* Right: Thread view */}
        {selectedMessage ? (
          <div className="flex-1 flex flex-col border rounded-2xl bg-card overflow-hidden">
            {/* Thread header */}
            <div className="p-4 border-b flex items-start justify-between shrink-0">
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setSelectedMessage(null)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div>
                  <h3 className="font-semibold text-sm">
                    {selectedMessage.subject}
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    {selectedMessage.user_name || selectedMessage.user_email}
                    {selectedMessage.user_email &&
                      selectedMessage.user_name && (
                        <span> · {selectedMessage.user_email}</span>
                      )}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  title="Archive"
                >
                  <Archive className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  title="Delete"
                  onClick={() => {
                    if (confirm("Delete this message?")) {
                      deleteMutation.mutate(selectedMessage.id);
                    }
                  }}
                  disabled={deleteMutation.isPending}
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Thread messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {threadLoading && !selectedMessage.replies ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : (
                <>
                  {/* Original message */}
                  <div className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold shrink-0 overflow-hidden">
                      {selectedMessage.user_avatar ? (
                        <img
                          src={selectedMessage.user_avatar}
                          alt={selectedMessage.user_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        getInitials(
                          selectedMessage.user_name,
                          selectedMessage.user_email
                        )
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold">
                          {selectedMessage.user_name ||
                            selectedMessage.user_email}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatDate(selectedMessage.created_at)}
                        </span>
                      </div>
                      <div className="mt-1 p-3 rounded-2xl rounded-tl-sm bg-muted/50 text-sm leading-relaxed">
                        {selectedMessage.body}
                      </div>
                    </div>
                  </div>

                  {/* Replies */}
                  {selectedMessage.replies?.map((reply) => (
                    <div
                      key={reply.id}
                      className={cn(
                        "flex gap-3",
                        reply.is_admin_reply && "flex-row-reverse"
                      )}
                    >
                      <div
                        className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                          reply.is_admin_reply
                            ? "gradient-primary text-primary-foreground"
                            : "bg-muted"
                        )}
                      >
                        {reply.is_admin_reply
                          ? "A"
                          : getInitials(reply.user_name, reply.user_email)}
                      </div>
                      <div className="flex-1 max-w-[80%]">
                        <div
                          className={cn(
                            "flex items-baseline gap-2",
                            reply.is_admin_reply && "flex-row-reverse"
                          )}
                        >
                          <span className="text-sm font-semibold">
                            {reply.is_admin_reply ? "You" : reply.user_name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatDate(reply.created_at)}
                          </span>
                        </div>
                        <div
                          className={cn(
                            "mt-1 p-3 text-sm leading-relaxed",
                            reply.is_admin_reply
                              ? "rounded-2xl rounded-tr-sm bg-primary text-primary-foreground"
                              : "rounded-2xl rounded-tl-sm bg-muted/50"
                          )}
                        >
                          {reply.body}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={threadEndRef} />
                </>
              )}
            </div>

            {/* Reply input */}
            <div className="p-4 border-t shrink-0 space-y-3">
              <Textarea
                placeholder="Write a reply…"
                rows={3}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && replyText.trim()) {
                    replyMutation.mutate({
                      messageId: selectedMessage.id,
                      body: replyText,
                    });
                  }
                }}
                className="resize-none"
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  ⌘ + Enter to send
                </span>
                <Button
                  size="sm"
                  className="gap-1.5"
                  disabled={!replyText.trim() || replyMutation.isPending}
                  onClick={() =>
                    replyMutation.mutate({
                      messageId: selectedMessage.id,
                      body: replyText,
                    })
                  }
                >
                  {replyMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  Send Reply
                </Button>
              </div>
            </div>
          </div>
        ) : (
          // Empty state when no message selected
          <div className="flex-1 hidden lg:flex flex-col items-center justify-center border rounded-2xl bg-card text-muted-foreground">
            <Inbox className="h-12 w-12 mb-3 opacity-30" />
            <p className="font-medium">Select a message to read</p>
            <p className="text-sm mt-1 opacity-70">
              Click any conversation on the left
            </p>
          </div>
        )}
      </div>
    </>
  );
}