// src/services/adminApi.ts

export const API_URL = import.meta.env.VITE_API_URL?.trim() ||
  'https://violet-moose-215968.hostingersite.com/backend';

async function fetchAdmin<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('admin_token');
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options?.headers,
    },
  });
  
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      window.location.href = '/admin18905/login';
    }
    const error = await response.json().catch(() => ({ error: 'Erro na API' }));
    throw new Error(error.error || `API error: ${response.status}`);
  }
  
  const result = await response.json();
  return result as T;
}

// ============================================================================
// Tipos - Usuários
// ============================================================================

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  birth_date: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  company: string | null;
  position: string | null;
  avatar_url: string | null;
  is_active: boolean;
  preferred_contact_method: string;
  created_at: string;
  updated_at: string;
  last_login: string | null;
  statistics?: {
    orders_count: number;
    rfqs_count: number;
    total_spent: number;
  };
}

export interface UsersResponse {
  success: boolean;
  data: User[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

// ============================================================================
// Tipos - Produtos
// ============================================================================

export interface Product {
  id: string;
  code: string;
  name: string;
  model: string | null;
  description: string | null;
  features: string | null;
  images: string | null;
  specifications: string | null;
  documents: string | null;
  availability: string;
  price: number | string;
  stock_quantity: number;
  view_count: number;
  is_active: boolean;
  subcategory_id: string | null;
  brand_id: string | null;
  category_name: string | null;
  subcategory_name: string | null;
  brand_name: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductsResponse {
  success: boolean;
  data: Product[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

// ============================================================================
// Tipos - Pedidos (ORDERS)
// ============================================================================

export interface Order {
  id: string;
  code: string;
  user_id: string;
  status_id: string;
  total_amount: number | string;
  currency: string;
  created_at: string;
  updated_at: string;
  user_name?: string;
  user_email?: string;
  user_company?: string | null;
  user_phone?: string | null;
  status_name?: string;
  status_color?: string;
  items_count?: number; // ✅ ADICIONADO
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_code: string;
  quantity: number;
  unit_price: number | string;
  total_price: number | string;
}

export interface OrderDetails extends Order {
  items: OrderItem[];
}

export interface OrdersResponse {
  success: boolean;
  data: Order[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

// ============================================================================
// Tipos - RFQs
// ============================================================================

export interface RFQItem {
  id: string;
  product_id: string;
  product_name: string;
  product_code: string;
  quantity: number;
  notes?: string;
}

export interface RFQ {
  id: string;
  code: string;
  user_id: string;
  user_name?: string;
  user_email?: string;
  user_company?: string | null;
  status: string;
  status_id?: string;
  message?: string;
  admin_reply?: string;
  created_at: string;
  updated_at?: string;
  items?: RFQItem[];
  items_count?: number;
  attachments?: { name: string; url: string }[];
}

export interface RFQsResponse {
  success: boolean;
  data: RFQ[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

// ============================================================================
// Tipos - Mensagens
// ============================================================================

export interface Message {
  id: string;
  thread_id: string;
  sender_type: 'user' | 'admin';
  sender_id: string;
  sender_name?: string;
  content: string;
  attachments?: { name: string; url: string; file_type?: string }[];
  is_read: boolean;
  created_at: string;
}

export interface MessageThread {
  id: string;
  subject: string;
  user_id: string;
  admin_id: string | null;
  user_name?: string;
  user_email?: string;
  status: string;
  priority: string;
  unread_count: number;
  last_message?: string;
  last_message_time?: string;
  created_at: string;
  updated_at: string;
  messages?: Message[];
}

export interface MessagesResponse {
  success: boolean;
  data: MessageThread[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

// ============================================================================
// Tipos - Dashboard & Analytics
// ============================================================================

export interface DashboardStatsResponse {
  success: boolean;
  data: {
    stats: {
      users: number;
      products: number;
      rfqs_pending: number;
      orders: number;
      messages_unread: number;
      total_revenue: number;
    };
    recent_activities: Activity[];
  };
}

export interface Activity {
  id: string;
  action: string;
  description: string;
  user_name: string | null;
  user_email: string | null;
  created_at: string;
}

export interface AnalyticsResponse {
  success: boolean;
  data: {
    revenue?: {
      total: number;
      change: number;
      over_time: { date: string; revenue: number; orders: number }[];
    };
    orders?: {
      total: number;
      change: number;
      by_status: { name: string; value: number }[];
    };
    users?: {
      new: number;
      change: number;
      growth: { date: string; new_users: number; active_users: number }[];
    };
    rfqs?: {
      total: number;
      change: number;
      funnel: { month: string; submitted: number; quoted: number; accepted: number }[];
    };
    products?: {
      top: { name: string; revenue: number; units: number }[];
    };
  };
}

// ============================================================================
// Endpoints - Dashboard
// ============================================================================

export async function getDashboardStats(): Promise<DashboardStatsResponse> {
  return fetchAdmin<DashboardStatsResponse>('/admin/stats');
}

export async function getAnalytics(period: string = '30'): Promise<AnalyticsResponse> {
  return fetchAdmin<AnalyticsResponse>(`/admin/analytics?period=${period}`);
}

// ============================================================================
// Endpoints - Usuários
// ============================================================================

export async function getUsers(
  limit: number = 20,
  offset: number = 0,
  search?: string,
  is_active?: boolean
): Promise<UsersResponse> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString()
  });
  if (search) params.append('search', search);
  if (is_active !== undefined) params.append('is_active', is_active.toString());
  
  return fetchAdmin<UsersResponse>(`/admin/users?${params.toString()}`);
}

export async function getUserDetails(userId: string): Promise<{ success: boolean; data: User }> {
  return fetchAdmin<{ success: boolean; data: User }>(`/admin/users/${userId}`);
}

export async function updateUserStatus(userId: string, isActive: boolean): Promise<any> {
  return fetchAdmin(`/admin/users/${userId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ is_active: isActive }),
  });
}

// ============================================================================
// Endpoints - Produtos
// ============================================================================

export async function getProducts(
  limit: number = 20,
  offset: number = 0,
  search?: string,
  is_active?: boolean,
  inStock?: boolean,
  category?: string,
  brand?: string
): Promise<ProductsResponse> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString()
  });
  if (search) params.append('search', search);
  if (is_active !== undefined) params.append('is_active', is_active.toString());
  if (inStock !== undefined) params.append('inStock', inStock.toString());
  if (category) params.append('category', category);
  if (brand) params.append('brand', brand);
  
  return fetchAdmin<ProductsResponse>(`/admin/products?${params.toString()}`);
}

export async function getProductDetails(productId: string): Promise<{ success: boolean; data: Product }> {
  return fetchAdmin<{ success: boolean; data: Product }>(`/admin/products/${productId}`);
}

export async function updateProduct(productId: string, data: Partial<Product>): Promise<any> {
  return fetchAdmin(`/admin/products/${productId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function createProduct(data: Partial<Product>): Promise<any> {
  return fetchAdmin('/admin/products', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function deleteProduct(productId: string): Promise<any> {
  return fetchAdmin(`/admin/products/${productId}`, {
    method: 'DELETE',
  });
}

// ============================================================================
// Endpoints - Pedidos (ORDERS)
// ============================================================================

export async function getOrders(
  limit: number = 20,
  offset: number = 0,
  search?: string,
  status?: string
): Promise<OrdersResponse> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString()
  });
  if (search) params.append('search', search);
  if (status) params.append('status', status);
  
  return fetchAdmin<OrdersResponse>(`/admin/orders?${params.toString()}`);
}

export async function getOrderDetails(orderId: string): Promise<{ success: boolean; data: OrderDetails }> {
  return fetchAdmin<{ success: boolean; data: OrderDetails }>(`/admin/orders/${orderId}`);
}

export async function updateOrderStatus(orderId: string, statusId: string): Promise<any> {
  return fetchAdmin(`/admin/orders/${orderId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status_id: statusId }),
  });
}

// ============================================================================
// Endpoints - RFQs ✅ ADICIONADO
// ============================================================================

export async function getRFQs(
  limit: number = 20,
  offset: number = 0,
  search?: string,
  status?: string
): Promise<RFQsResponse> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString()
  });
  if (search) params.append('search', search);
  if (status) params.append('status', status);
  
  return fetchAdmin<RFQsResponse>(`/admin/rfqs?${params.toString()}`);
}

export async function getRFQDetails(rfqId: string): Promise<{ success: boolean; data: RFQ }> {
  return fetchAdmin<{ success: boolean; data: RFQ }>(`/admin/rfqs/${rfqId}`);
}

export async function updateRFQStatus(rfqId: string, status: string): Promise<any> {
  return fetchAdmin(`/admin/rfqs/${rfqId}/status`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
}

export async function replyToRFQ(rfqId: string, message: string, attachments?: any[]): Promise<any> {
  // Usa /rfqs/:id/reply que: salva mensagem + muda status para 'completed' + envia email ao utilizador
  return fetchAdmin(`/rfqs/${rfqId}/reply`, {
    method: 'POST',
    body: JSON.stringify({ message, attachments }),
  });
}

// ============================================================================
// Endpoints - Mensagens ✅ ADICIONADO
// ============================================================================

export async function getMessages(
  limit: number = 20,
  offset: number = 0,
  status?: string
): Promise<MessagesResponse> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString()
  });
  if (status) params.append('status', status);
  
  return fetchAdmin<MessagesResponse>(`/admin/messages?${params.toString()}`);
}

export async function getMessageThread(threadId: string): Promise<{ success: boolean; data: MessageThread }> {
  return fetchAdmin<{ success: boolean; data: MessageThread }>(`/admin/messages/${threadId}`);
}

export async function replyToMessage(threadId: string, content: string, attachments?: any[]): Promise<any> {
  return fetchAdmin(`/admin/messages/${threadId}`, {
    method: 'POST',
    body: JSON.stringify({ content, attachments }),
  });
}

export async function markMessageRead(threadId: string): Promise<any> {
  return fetchAdmin(`/admin/messages/${threadId}/read`, {
    method: 'PUT',
  });
}

export async function deleteMessage(messageId: string): Promise<any> {
  return fetchAdmin(`/admin/messages/${messageId}`, {
    method: 'DELETE',
  });
}

// ============================================================================
// Endpoints - Configurações
// ============================================================================

export async function getCategories(): Promise<any> {
  return fetchAdmin('/admin/categories');
}

export async function getSubcategories(categoryId?: string): Promise<any> {
  const params = new URLSearchParams();
  if (categoryId) params.append('category_id', categoryId);
  return fetchAdmin(`/admin/subcategories?${params.toString()}`);
}

export async function getBrands(): Promise<any> {
  return fetchAdmin('/admin/brands');
}

export async function getActivityLogs(limit: number = 100, offset: number = 0): Promise<any> {
  const params = new URLSearchParams({
    limit: limit.toString(),
    offset: offset.toString()
  });
  return fetchAdmin(`/admin/activity-logs?${params.toString()}`);
}
// ============================================================================
// Tipos - Contact Page
// ============================================================================

export interface ContactRecord {
  id: string;
  slug: string;
  title: string | null;
  details: string[] | string | Record<string, any> | null;
  description: string | null;
  icon: string | null;
  type: 'info' | 'faq';
  sort_order: number;
  is_active: boolean;
}

// ============================================================================
// Tipos - Blog
// ============================================================================

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content?: string;
  image: string | null;
  category: string | null;
  author: string | null;
  readTime: string | null;
  featured: boolean;
  is_active: boolean;
  date: string;
  created_at?: string;
  updated_at?: string;
}

export interface BlogResponse {
  success: boolean;
  data: BlogPost[];
  pagination: { total: number; limit: number; offset: number };
}

// ============================================================================
// Endpoints - Contact Page
// ============================================================================

export async function getAdminContact(type?: 'info' | 'faq'): Promise<{ success: boolean; data: ContactRecord[] }> {
  const params = type ? `?type=${type}` : '';
  return fetchAdmin(`/admin/contact${params}`);
}

export async function updateContactRecord(slug: string, data: Partial<ContactRecord>): Promise<any> {
  return fetchAdmin(`/admin/contact/${slug}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function createContactRecord(data: Omit<ContactRecord, 'id'>): Promise<any> {
  return fetchAdmin('/admin/contact', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function deleteContactRecord(slug: string): Promise<any> {
  return fetchAdmin(`/admin/contact/${slug}`, { method: 'DELETE' });
}

// ============================================================================
// Endpoints - Blog
// ============================================================================

export async function getAdminBlogPosts(
  limit = 20, offset = 0, search?: string
): Promise<BlogResponse> {
  const params = new URLSearchParams({ limit: limit.toString(), offset: offset.toString() });
  if (search) params.append('search', search);
  return fetchAdmin<BlogResponse>(`/admin/blog?${params.toString()}`);
}

export async function getAdminBlogPost(slug: string): Promise<{ success: boolean; data: BlogPost }> {
  return fetchAdmin(`/admin/blog/${slug}`);
}

export async function createBlogPost(data: Omit<BlogPost, 'id'>): Promise<any> {
  return fetchAdmin('/admin/blog', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateBlogPost(slug: string, data: Partial<BlogPost>): Promise<any> {
  return fetchAdmin(`/admin/blog/${slug}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteBlogPost(slug: string): Promise<any> {
  return fetchAdmin(`/admin/blog/${slug}`, { method: 'DELETE' });
}