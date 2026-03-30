// ============================================================================
// types/index.ts
// Tipos de domínio centralizados para toda a aplicação.
// Importa daqui em vez de definir tipos inline nos componentes/hooks.
// ============================================================================

// ============================================================================
// Utilitários genéricos
// ============================================================================

/** Resposta paginada da API */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
  };
}

/** Resposta simples da API (item único) */
export interface SingleResponse<T> {
  data: T;
}

// ============================================================================
// Blog
// ============================================================================

export type BlogPostStatus = 'draft' | 'published' | 'archived';

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  cover_image?: string;
  author?: string;
  status: BlogPostStatus;
  tags?: string[];
  published_at?: string;
  created_at: string;
  updated_at: string;
}

/** Payload para criar um artigo (sem id e sem timestamps) */
export type CreateBlogPostPayload = Omit<BlogPost, 'id' | 'created_at' | 'updated_at'>;

/** Payload para actualizar um artigo (todos os campos opcionais) */
export type UpdateBlogPostPayload = Partial<CreateBlogPostPayload>;

/** Estado do formulário de blog no front-end (tags como string CSV) */
export interface BlogFormData {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  author: string;
  status: BlogPostStatus;
  cover_image: string;
  /** Tags separadas por vírgula — convertidas para string[] antes do envio */
  tags: string;
}

// ============================================================================
// Contacto
// ============================================================================

export type ContactRecordType = 'info' | 'faq';

export interface ContactRecord {
  id: string;
  slug: string;
  type: ContactRecordType;
  /** Etiqueta visível (ex: "Email", "Telefone", "Qual é o horário?") */
  label: string;
  /** Valor ou resposta associada */
  value: string;
  /** Ordem de apresentação na UI */
  order?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

/** Payload para criar um registo de contacto */
export type CreateContactRecordPayload = Omit<ContactRecord, 'id' | 'slug' | 'created_at' | 'updated_at'>;

/** Payload para actualizar um registo de contacto */
export type UpdateContactRecordPayload = Partial<CreateContactRecordPayload>;

/** Estado do formulário de contacto/FAQ no front-end */
export interface ContactFormData {
  type: ContactRecordType;
  label: string;
  value: string;
  order: number;
  is_active: boolean;
}

// ============================================================================
// Produto
// ============================================================================

export type ProductAvailability = 'Em Estoque' | 'Sob Encomenda';

export interface Product {
  id: string;
  name: string;
  code: string;
  model?: string;
  description?: string;
  price: number | string;
  stock_quantity: number;
  is_active: boolean;
  availability: ProductAvailability;
  view_count: number;
  subcategory_id?: string;
  brand_id?: string;
  category_name?: string;
  subcategory_name?: string;
  brand_name?: string;
  specifications?: string;
  created_at: string;
  updated_at: string;
}

/** Payload para criar/editar produto */
export interface ProductFormData {
  name: string;
  code: string;
  model: string;
  description: string;
  price: number;
  stock_quantity: number;
  is_active: boolean;
  availability: ProductAvailability;
  subcategory_id: string;
  brand_id: string;
}

// ============================================================================
// Filtros e pesquisa global
// ============================================================================

export interface SearchFilters {
  inStock?: boolean;
  category?: string;
  brand?: string;
}

export interface SearchContextValue {
  query: string;
  setQuery: (q: string) => void;
  filters: SearchFilters;
  setFilters: (f: SearchFilters) => void;
}

// ============================================================================
// Estado dos hooks
// ============================================================================

export interface UseAdminBlogReturn {
  posts: BlogPost[];
  total: number;
  loading: boolean;
  error: string | null;
  search: string;
  setSearch: (s: string) => void;
  page: number;
  setPage: (p: number) => void;
  limit: number;
  getPost: (slug: string) => Promise<SingleResponse<BlogPost>>;
  create: (data: Omit<BlogPost, 'id'>) => Promise<void>;
  update: (slug: string, data: Partial<BlogPost>) => Promise<void>;
  remove: (slug: string) => Promise<void>;
  reload: () => void;
}

export interface UseAdminContactReturn {
  records: ContactRecord[];
  loading: boolean;
  error: string | null;
  update: (slug: string, data: Partial<ContactRecord>) => Promise<void>;
  create: (data: Omit<ContactRecord, 'id'>) => Promise<void>;
  remove: (slug: string) => Promise<void>;
  reload: () => void;
}