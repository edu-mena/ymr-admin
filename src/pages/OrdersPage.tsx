import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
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
  CheckCircle2,
  Clock,
  Truck,
  Package,
  XCircle,
  Loader2,
  AlertCircle,
  Search,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ShoppingBag,
  Filter,
} from "lucide-react";
import {
  getOrders,
  getOrderDetails,
  updateOrderStatus,
  type Order,
} from "@/services/adminApi";
import { useSearch } from "@/context/SearchContext";

// ============================================================================
// Types
// ============================================================================

interface OrderItem {
  id: string;
  product_id: string;
  product_name: string;
  product_code: string;
  quantity: number;
  unit_price: number | string;
  total_price: number | string;
}

interface OrderDetails extends Order {
  user_name?: string;
  user_email?: string;
  user_phone?: string | null;
  user_company?: string | null;
  status_name?: string;
  status_color?: string;
  items?: OrderItem[];
}

const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "11111111-1111-1111-1111-111111111111", label: "Pending" },
  { value: "22222222-2222-2222-2222-222222222222", label: "Processing" },
  { value: "33333333-3333-3333-3333-333333333333", label: "Shipped" },
  { value: "44444444-4444-4444-4444-444444444444", label: "Cancelled" },
  { value: "55555555-5555-5555-5555-555555555555", label: "Completed" },
];

const timelineSteps = [
  { label: "Placed", icon: Package, statusId: "11111111-1111-1111-1111-111111111111" },
  { label: "Processing", icon: Clock, statusId: "22222222-2222-2222-2222-222222222222" },
  { label: "Shipped", icon: Truck, statusId: "33333333-3333-3333-3333-333333333333" },
  { label: "Completed", icon: CheckCircle2, statusId: "55555555-5555-5555-5555-555555555555" },
];

// ============================================================================
// Helpers
// ============================================================================

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString("pt-AO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const formatCurrency = (value: number | string) => {
  const num = typeof value === "number" ? value : parseFloat(value);
  return `Kz ${num.toLocaleString("pt-AO")}`;
};

const getTimelineIndex = (statusId: string) => {
  const i = timelineSteps.findIndex((s) => s.statusId === statusId);
  return i >= 0 ? i : 0;
};

// ============================================================================
// Component
// ============================================================================

export default function OrdersPage() {
  const queryClient = useQueryClient();
  const { query } = useSearch();

  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<OrderDetails | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");

  const perPage = 20;

  useEffect(() => {
    const h = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(h);
  }, [query]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, statusFilter]);

  // ── Queries ────────────────────────────────────────────────────────────────

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["adminOrders", page, debouncedQuery, statusFilter],
    queryFn: () =>
      getOrders(
        perPage,
        (page - 1) * perPage,
        debouncedQuery || undefined,
        statusFilter === "all" ? undefined : statusFilter
      ),
    retry: 2,
  });

  const { data: detailsQuery, isLoading: detailsLoading } = useQuery({
    queryKey: ["orderDetails", selectedOrder?.id],
    queryFn: () => (selectedOrder ? getOrderDetails(selectedOrder.id) : null),
    enabled: !!selectedOrder,
  });

  useEffect(() => {
    if (detailsQuery?.data) setSelectedOrder(detailsQuery.data);
  }, [detailsQuery]);

  // ── Mutations ─────────────────────────────────────────────────────────────

  const updateStatusMutation = useMutation({
    mutationFn: ({ orderId, statusId }: { orderId: string; statusId: string }) =>
      updateOrderStatus(orderId, statusId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminOrders"] });
      queryClient.invalidateQueries({ queryKey: ["orderDetails"] });
      setIsUpdatingStatus(false);
    },
  });

  // ── Derived ───────────────────────────────────────────────────────────────

  const orders = data?.data || [];
  const totalOrders = data?.pagination?.total || 0;
  const totalPages = Math.ceil(totalOrders / perPage);
  const isCancelled =
    selectedOrder?.status_id === "44444444-4444-4444-4444-444444444444";

  // ── Loading / Error ────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading orders...</span>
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
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="ml-4"
        >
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
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">
            Track and manage customer orders.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Status filter */}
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            className="h-9"
          >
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
                <th className="p-4 font-medium">Order</th>
                <th className="p-4 font-medium">Customer</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Items</th>
                <th className="p-4 font-medium">Total</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.length > 0 ? (
                orders.map((order) => (
                  <tr
                    key={order.id}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                  >
                    <td className="p-4 font-mono font-semibold text-xs">
                      {order.code}
                    </td>
                    <td className="p-4">
                      <p className="font-medium">
                        {order.user_name || order.user_email || "—"}
                      </p>
                      {order.user_company && (
                        <p className="text-xs text-muted-foreground">
                          {order.user_company}
                        </p>
                      )}
                    </td>
                    <td className="p-4 text-muted-foreground text-xs">
                      {formatDate(order.created_at)}
                    </td>
                    <td className="p-4 text-center">
                      <Badge variant="secondary">
                        {order.items_count ?? "—"}
                      </Badge>
                    </td>
                    <td className="p-4 font-semibold">
                      {formatCurrency(order.total_amount)}
                    </td>
                    <td className="p-4">
                      <StatusBadge status={order.status_name?.toLowerCase() ?? "pending"} />
                    </td>
                    <td className="p-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setSelectedOrder(order as OrderDetails);
                          setIsUpdatingStatus(false);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-muted-foreground">
                    <ShoppingBag className="h-10 w-10 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">No orders found</p>
                    {debouncedQuery && (
                      <p className="text-xs mt-1">
                        No results for{" "}
                        <strong>&ldquo;{debouncedQuery}&rdquo;</strong>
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
            Showing {orders.length} of {totalOrders} orders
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

      {/* Order Details Dialog */}
      <Dialog
        open={!!selectedOrder}
        onOpenChange={() => {
          setSelectedOrder(null);
          setIsUpdatingStatus(false);
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center gap-3">
              <span>Order {selectedOrder?.code}</span>
              {selectedOrder?.status_name && (
                <Badge
                  variant={
                    selectedOrder.status_name.toLowerCase() === "completed"
                      ? "default"
                      : "secondary"
                  }
                >
                  {selectedOrder.status_name}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>Complete order information</DialogDescription>
          </DialogHeader>

          {detailsLoading && !selectedOrder?.items ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          ) : selectedOrder ? (
            <div className="space-y-6">
              {/* Customer + Order meta */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/30 rounded-xl">
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm mb-2">Customer</h4>
                  <p className="text-sm font-medium">
                    {selectedOrder.user_name || "—"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {selectedOrder.user_email}
                  </p>
                  {selectedOrder.user_phone && (
                    <p className="text-xs text-muted-foreground">
                      {selectedOrder.user_phone}
                    </p>
                  )}
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-sm mb-2">Details</h4>
                  <p className="text-sm">
                    {selectedOrder.user_company || "—"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Placed on {formatDate(selectedOrder.created_at)}
                  </p>
                </div>
              </div>

              {/* Status Timeline */}
              {!isCancelled ? (
                <div>
                  <h4 className="font-semibold text-sm mb-4">Order Progress</h4>
                  <div className="relative flex items-start justify-between">
                    {/* connecting line */}
                    <div className="absolute top-5 left-5 right-5 h-px bg-border" />
                    {timelineSteps.map((step, i) => {
                      const current = getTimelineIndex(selectedOrder.status_id);
                      const done = i <= current;
                      return (
                        <div
                          key={step.label}
                          className="relative flex flex-col items-center gap-2 flex-1"
                        >
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center z-10 border-2 transition-all ${
                              done
                                ? "gradient-primary border-primary"
                                : "bg-background border-border"
                            }`}
                          >
                            <step.icon
                              className={`h-4 w-4 ${
                                done
                                  ? "text-primary-foreground"
                                  : "text-muted-foreground"
                              }`}
                            />
                          </div>
                          <span
                            className={`text-xs text-center ${
                              done ? "font-semibold" : "text-muted-foreground"
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                  <XCircle className="h-5 w-5 text-destructive shrink-0" />
                  <span className="text-sm font-medium text-destructive">
                    This order was cancelled
                  </span>
                </div>
              )}

              {/* Update Status Panel */}
              {isUpdatingStatus && (
                <div className="p-4 border rounded-xl bg-muted/30 space-y-3">
                  <h4 className="font-semibold text-sm">Update Order Status</h4>
                  <Select
                    onValueChange={(v) => {
                      if (
                        confirm(
                          "Are you sure you want to update this order's status?"
                        )
                      ) {
                        updateStatusMutation.mutate({
                          orderId: selectedOrder.id,
                          statusId: v,
                        });
                      }
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select new status…" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="11111111-1111-1111-1111-111111111111">
                        Pending
                      </SelectItem>
                      <SelectItem value="22222222-2222-2222-2222-222222222222">
                        Processing
                      </SelectItem>
                      <SelectItem value="33333333-3333-3333-3333-333333333333">
                        Shipped
                      </SelectItem>
                      <SelectItem value="44444444-4444-4444-4444-444444444444">
                        Cancelled
                      </SelectItem>
                      <SelectItem value="55555555-5555-5555-5555-555555555555">
                        Completed
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {updateStatusMutation.isPending && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" /> Updating…
                    </div>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsUpdatingStatus(false)}
                  >
                    Cancel
                  </Button>
                </div>
              )}

              {/* Items list */}
              <div>
                <h4 className="font-semibold text-sm mb-3">
                  Items ({selectedOrder.items?.length ?? 0})
                </h4>
                <div className="space-y-2">
                  {selectedOrder.items && selectedOrder.items.length > 0 ? (
                    selectedOrder.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between items-center text-sm p-3 rounded-lg bg-muted/30"
                      >
                        <div>
                          <p className="font-medium">{item.product_name}</p>
                          <p className="text-xs text-muted-foreground">
                            SKU: {item.product_code} · Qty: {item.quantity}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            {formatCurrency(item.total_price)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatCurrency(item.unit_price)} × {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-6">
                      No items available
                    </p>
                  )}
                </div>
              </div>

              {/* Order summary */}
              <div className="border-t pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(selectedOrder.total_amount)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>Kz 0.00</span>
                </div>
                <div className="flex justify-between font-bold text-base border-t pt-3">
                  <span>Total</span>
                  <span>{formatCurrency(selectedOrder.total_amount)}</span>
                </div>
              </div>
            </div>
          ) : null}

          <DialogFooter className="pt-4 border-t gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedOrder(null);
                setIsUpdatingStatus(false);
              }}
            >
              Close
            </Button>
            {selectedOrder && !isCancelled && (
              <Button
                onClick={() => setIsUpdatingStatus((v) => !v)}
                disabled={updateStatusMutation.isPending}
              >
                {isUpdatingStatus ? "Hide" : "Update Status"}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}