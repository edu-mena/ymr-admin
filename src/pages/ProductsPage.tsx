import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { StatusBadge } from "@/components/StatusBadge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
  Eye,
  Copy,
  Pencil,
  Ban,
  Loader2,
  AlertCircle,
  Package,
  Tag,
  DollarSign,
  X,
  Save,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  getProducts,
  getProductDetails,
  API_URL,
  type Product,
} from "@/services/adminApi";
// No início do componente:
import { useSearch } from "@/context/SearchContext";


// ============================================================================
// Tipos do Formulário
// ============================================================================

interface ProductFormData {
  name: string;
  code: string;
  model: string;
  description: string;
  price: number;
  stock_quantity: number;
  is_active: boolean;
  availability: string;
  subcategory_id: string;
  brand_id: string;
}

const initialFormData: ProductFormData = {
  name: "",
  code: "",
  model: "",
  description: "",
  price: 0,
  stock_quantity: 0,
  is_active: true,
  availability: "Em Estoque",
  subcategory_id: "",
  brand_id: "",
};

// ============================================================================
// Componente Principal
// ============================================================================

export default function ProductsPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [viewProduct, setViewProduct] = useState<Product | null>(null);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState<ProductFormData>(initialFormData);
  const [activeTab, setActiveTab] = useState("basic");
  const [page, setPage] = useState(1);
  const [productDetails, setProductDetails] = useState<Product | null>(null);

  const perPage = 20;

  const { query, filters } = useSearch(); // ✅ Usa contexto global
  
  

  // ============================================================================
  // Debounce da pesquisa
  // ============================================================================

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // ============================================================================
  // Queries
  // ============================================================================

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['adminProducts', query, filters],
    queryFn: () => getProducts(
      perPage, 
      (page - 1) * perPage, 
      query || undefined,
      undefined,
      filters.inStock,
      filters.category,
      filters.brand
    ),
    retry: 2,
  });

  const { data: productDetailsQuery } = useQuery({
    queryKey: ["productDetails", viewProduct?.id],
    queryFn: () =>
      viewProduct ? getProductDetails(viewProduct.id) : null,
    enabled: !!viewProduct,
  });

  useEffect(() => {
    if (productDetailsQuery?.data) {
      setProductDetails(productDetailsQuery.data);
    }
  }, [productDetailsQuery]);

  // ============================================================================
  // Mutations
  // ============================================================================

  const createProductMutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
      const token = localStorage.getItem("admin_token");
      const response = await fetch(`${API_URL}/admin/products`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erro ao criar produto");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
      setShowForm(false);
      setFormData(initialFormData);
      setActiveTab("basic");
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({
      productId,
      updateData,
    }: {
      productId: string;
      updateData: Partial<ProductFormData>;
    }) => {
      const token = localStorage.getItem("admin_token");
      const response = await fetch(`${API_URL}/admin/products/${productId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erro ao atualizar produto");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
      setEditProduct(null);
      setFormData(initialFormData);
      setActiveTab("basic");
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (productId: string) => {
      const token = localStorage.getItem("admin_token");
      const response = await fetch(`${API_URL}/admin/products/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Erro ao desativar produto");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
      setViewProduct(null);
      setProductDetails(null);
    },
  });

  // ============================================================================
  // Dados derivados
  // ============================================================================

  const products = data?.data || [];
  const totalProducts = data?.pagination?.total || 0;
  const totalPages = Math.ceil(totalProducts / perPage);
  const displayProduct = productDetails || viewProduct;

  // ============================================================================
  // Handlers
  // ============================================================================

  const handleInputChange = (field: keyof ProductFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProduct = () => {
    if (editProduct) {
      updateProductMutation.mutate({
        productId: editProduct.id,
        updateData: formData,
      });
    } else {
      createProductMutation.mutate(formData);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditProduct(product);
    setFormData({
      name: product.name,
      code: product.code,
      model: product.model || "",
      description: product.description || "",
      price: typeof product.price === "number" ? product.price : parseFloat(product.price),
      stock_quantity: product.stock_quantity,
      is_active: product.is_active,
      availability: product.availability,
      subcategory_id: product.subcategory_id || "",
      brand_id: product.brand_id || "",
    });
    setShowForm(true);
    setActiveTab("basic");
  };

  const handleDeactivateProduct = (productId: string) => {
    if (confirm("Desativar este produto?")) {
      deleteProductMutation.mutate(productId);
    }
  };

  const handleCopySKU = (sku: string) => {
    navigator.clipboard.writeText(sku);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditProduct(null);
    setFormData(initialFormData);
    setActiveTab("basic");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-AO", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ============================================================================
  // Loading & Error States
  // ============================================================================

  if (isLoading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">
          Carregando produtos...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <AlertCircle className="h-8 w-8 text-destructive" />
        <span className="ml-3 text-destructive">
          Erro: {(error as Error).message}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => refetch()}
          className="ml-4"
        >
          Tentar
        </Button>
      </div>
    );
  }

  // ============================================================================
  // Render
  // ============================================================================

  return (
    <>
      {/* Header */}
      <div className="page-header flex items-start justify-between">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Manage your product catalog.</p>
        </div>
        <Button
          onClick={() => {
            setEditProduct(null);
            setFormData(initialFormData);
            setShowForm(true);
          }}
          className="gap-2"
        >
          <Plus className="h-4 w-4" /> Add Product
        </Button>
      </div>

      {/* Table */}
      <div className="table-container">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted-foreground border-b bg-muted/30">
                <th className="p-4 font-medium">Product</th>
                <th className="p-4 font-medium">SKU</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Brand</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium">Stock</th>
                <th className="p-4 font-medium">Status</th>
                <th className="p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length > 0 ? (
                products.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                          <Package className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">{p.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {p.category_name || "—"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground font-mono text-xs">
                          {p.code}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => handleCopySKU(p.code)}
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    </td>
                    <td className="p-4">{p.category_name || "—"}</td>
                    <td className="p-4">{p.brand_name || "—"}</td>
                    <td className="p-4 font-semibold">
                      Kz{" "}
                      {typeof p.price === "number"
                        ? p.price.toLocaleString("pt-AO")
                        : parseFloat(p.price).toLocaleString("pt-AO")}
                    </td>
                    <td className="p-4">
                      <span
                        className={
                          p.stock_quantity === 0
                            ? "text-destructive font-medium"
                            : p.stock_quantity < 10
                            ? "text-warning font-medium"
                            : ""
                        }
                      >
                        {p.stock_quantity}
                      </span>
                    </td>
                    <td className="p-4">
                      <StatusBadge
                        status={p.is_active ? "active" : "inactive"}
                      />
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => {
                            setViewProduct(p);
                            setProductDetails(null);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleEditProduct(p)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleDeactivateProduct(p.id)}
                        >
                          <Ban className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-muted-foreground">
                    <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No products found</p>
                    <p className="text-xs mt-2">Total: {totalProducts}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between p-4 border-t">
          <p className="text-sm text-muted-foreground">
            Showing {products.length} of {totalProducts} products
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm">
              Page {page} of {totalPages || 1}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* View Product Dialog */}
      <Dialog
        open={!!viewProduct}
        onOpenChange={() => {
          setViewProduct(null);
          setProductDetails(null);
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading flex items-center justify-between">
              <span>Product Details</span>
              {displayProduct && (
                <Badge
                  variant={displayProduct.is_active ? "default" : "secondary"}
                >
                  {displayProduct.is_active ? "Active" : "Inactive"}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription>
              Complete product information
            </DialogDescription>
          </DialogHeader>

          {displayProduct && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="w-full">
                <TabsTrigger value="overview" className="flex-1">
                  Overview
                </TabsTrigger>
                <TabsTrigger value="details" className="flex-1">
                  Details
                </TabsTrigger>
                <TabsTrigger value="metadata" className="flex-1">
                  Metadata
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4 pt-4">
                <div className="flex items-start gap-4 p-4 bg-muted/30 rounded-xl">
                  <div className="w-20 h-20 rounded-xl bg-muted flex items-center justify-center">
                    <Package className="h-10 w-10 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold">{displayProduct.name}</h3>
                    <p className="text-muted-foreground font-mono text-sm">
                      {displayProduct.code}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {displayProduct.category_name && (
                        <Badge variant="outline">
                          <Tag className="h-3 w-3 mr-1" />
                          {displayProduct.category_name}
                        </Badge>
                      )}
                      {displayProduct.brand_name && (
                        <Badge variant="outline">
                          {displayProduct.brand_name}
                        </Badge>
                      )}
                      <Badge
                        variant={
                          displayProduct.availability === "Em Estoque"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {displayProduct.availability}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-primary">
                      Kz{" "}
                      {typeof displayProduct.price === "number"
                        ? displayProduct.price.toLocaleString("pt-AO")
                        : parseFloat(displayProduct.price).toLocaleString("pt-AO")}
                    </p>
                    <p className="text-xs text-muted-foreground">Unit Price</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-muted/30 rounded-lg text-center">
                    <Package className="h-5 w-5 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-lg font-bold">{displayProduct.stock_quantity}</p>
                    <p className="text-xs text-muted-foreground">In Stock</p>
                  </div>
                  <div className="p-3 bg-muted/30 rounded-lg text-center">
                    <p className="text-lg font-bold">{displayProduct.view_count}</p>
                    <p className="text-xs text-muted-foreground">Views</p>
                  </div>
                  <div className="p-3 bg-muted/30 rounded-lg text-center">
                    <p className="text-xs font-mono">
                      {displayProduct.id.substring(0, 8)}...
                    </p>
                    <p className="text-xs text-muted-foreground">Product ID</p>
                  </div>
                  <div className="p-3 bg-muted/30 rounded-lg text-center">
                    <StatusBadge
                      status={displayProduct.is_active ? "active" : "inactive"}
                    />
                    <p className="text-xs text-muted-foreground mt-1">Status</p>
                  </div>
                </div>

                {displayProduct.description && (
                  <div>
                    <h4 className="font-semibold mb-2">Description</h4>
                    <p className="text-sm text-muted-foreground">
                      {displayProduct.description}
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="details" className="space-y-4 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h4 className="font-semibold">Product Info</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Name</span>
                        <span>{displayProduct.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Code/SKU</span>
                        <span className="font-mono">{displayProduct.code}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Model</span>
                        <span>{displayProduct.model || "—"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Availability</span>
                        <span>{displayProduct.availability}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold">Pricing & Stock</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Price</span>
                        <span className="font-semibold">
                          Kz{" "}
                          {typeof displayProduct.price === "number"
                            ? displayProduct.price.toLocaleString("pt-AO")
                            : parseFloat(displayProduct.price).toLocaleString("pt-AO")}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Stock</span>
                        <span>{displayProduct.stock_quantity}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Views</span>
                        <span>{displayProduct.view_count}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold">Classification</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Category</span>
                        <span>{displayProduct.category_name || "—"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subcategory</span>
                        <span>{displayProduct.subcategory_name || "—"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Brand</span>
                        <span>{displayProduct.brand_name || "—"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold">Timestamps</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Created</span>
                        <span className="text-xs">
                          {formatDate(displayProduct.created_at)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Updated</span>
                        <span className="text-xs">
                          {formatDate(displayProduct.updated_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="metadata" className="space-y-4 pt-4">
                <div className="space-y-3">
                  <h4 className="font-semibold">Raw Product ID</h4>
                  <code className="block p-3 bg-muted rounded text-xs font-mono break-all">
                    {displayProduct.id}
                  </code>
                </div>

                {displayProduct.specifications &&
                  displayProduct.specifications !== "[]" && (
                    <div>
                      <h4 className="font-semibold mb-2">Specifications</h4>
                      <pre className="p-3 bg-muted rounded text-xs overflow-auto max-h-40">
                        {displayProduct.specifications}
                      </pre>
                    </div>
                  )}
              </TabsContent>
            </Tabs>
          )}

          <DialogFooter className="pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                setViewProduct(null);
                setProductDetails(null);
              }}
            >
              <X className="h-4 w-4 mr-2" />
              Close
            </Button>
            {displayProduct && (
              <Button
                onClick={() => {
                  setViewProduct(null);
                  setProductDetails(null);
                  handleEditProduct(displayProduct);
                }}
              >
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add/Edit Product Form Dialog */}
      <Dialog open={showForm} onOpenChange={resetForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">
              {editProduct ? "Edit Product" : "Add Product"}
            </DialogTitle>
          </DialogHeader>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="w-full">
              <TabsTrigger value="basic" className="flex-1">
                Basic
              </TabsTrigger>
              <TabsTrigger value="pricing" className="flex-1">
                Pricing
              </TabsTrigger>
            </TabsList>
            <TabsContent value="basic" className="space-y-4 pt-4">
              <div>
                <Label>Name *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>SKU *</Label>
                  <Input
                    value={formData.code}
                    onChange={(e) => handleInputChange("code", e.target.value)}
                  />
                </div>
                <div>
                  <Label>Model</Label>
                  <Input
                    value={formData.model}
                    onChange={(e) => handleInputChange("model", e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Label>Description</Label>
                <textarea
                  className="w-full min-h-[100px] p-2 border rounded-md"
                  value={formData.description}
                  onChange={(e) =>
                    handleInputChange("description", e.target.value)
                  }
                />
              </div>
            </TabsContent>
            <TabsContent value="pricing" className="space-y-4 pt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Price (Kz) *</Label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) =>
                      handleInputChange("price", parseFloat(e.target.value) || 0)
                    }
                  />
                </div>
                <div>
                  <Label>Stock *</Label>
                  <Input
                    type="number"
                    value={formData.stock_quantity}
                    onChange={(e) =>
                      handleInputChange(
                        "stock_quantity",
                        parseInt(e.target.value) || 0
                      )
                    }
                  />
                </div>
              </div>
              <div>
                <Label>Availability</Label>
                <Select
                  value={formData.availability}
                  onValueChange={(v) => handleInputChange("availability", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Em Estoque">Em Estoque</SelectItem>
                    <SelectItem value="Sob Encomenda">Sob Encomenda</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Status</Label>
                <Select
                  value={formData.is_active ? "active" : "inactive"}
                  onValueChange={(v) =>
                    handleInputChange("is_active", v === "active")
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </TabsContent>
          </Tabs>
          <DialogFooter className="pt-4">
            <Button variant="outline" onClick={resetForm}>
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
            <Button
              onClick={handleSaveProduct}
              disabled={
                createProductMutation.isPending ||
                updateProductMutation.isPending
              }
            >
              {createProductMutation.isPending ||
              updateProductMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {editProduct ? "Update" : "Save"}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

  