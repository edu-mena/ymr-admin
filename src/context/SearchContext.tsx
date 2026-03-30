import { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

export type SearchPageType = 'products' | 'users' | 'rfqs' | 'orders' | 'messages' | 'dashboard';

export interface SearchFilters {
  // Products
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  
  // Users
  role?: string;
  status?: 'active' | 'inactive';
  country?: string;
  
  // RFQs
  rfqStatus?: 'active' | 'submitted' | 'completed' | 'cancelled';
  dateFrom?: string;
  dateTo?: string;
  
  // Orders
  orderStatus?: string;
  
  // Messages
  messageType?: 'all' | 'unread' | 'read';
}

export interface SearchContextType {
  page: SearchPageType;
  query: string;
  setQuery: (query: string) => void;
  filters: SearchFilters;
  setFilter: <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => void;
  clearFilters: () => void;
  availableFilters: string[];
  placeholder: string;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

// Configuração por página — fora do componente, objetos estáveis
const PAGE_CONFIG: Record<SearchPageType, {
  placeholder: string;
  availableFilters: string[];
  defaultFilters: SearchFilters;
}> = {
  products: {
    placeholder: 'Search products by name, SKU, code...',
    availableFilters: ['category', 'brand', 'inStock'],
    defaultFilters: {},
  },
  users: {
    placeholder: 'Search users by name, email, company...',
    availableFilters: ['status', 'country'],
    defaultFilters: {},
  },
  rfqs: {
    placeholder: 'Search RFQs by name, customer, status...',
    availableFilters: ['rfqStatus'],
    defaultFilters: {},
  },
  orders: {
    placeholder: 'Search orders by code, customer...',
    availableFilters: ['orderStatus'],
    defaultFilters: {},
  },
  messages: {
    placeholder: 'Search messages by subject, customer...',
    availableFilters: ['messageType'],
    defaultFilters: { messageType: 'all' },
  },
  dashboard: {
    placeholder: 'Search anything...',
    availableFilters: [],
    defaultFilters: {},
  },
};

// FIX: função pura fora do componente — não recriada a cada render
function getPageFromPath(pathname: string): SearchPageType {
  const path = pathname.replace('/admin18905', '').replace('/admin189205', '');
  if (path === '/' || path === '') return 'dashboard';
  if (path.startsWith('/products')) return 'products';
  if (path.startsWith('/users')) return 'users';
  if (path.startsWith('/rfqs')) return 'rfqs';
  if (path.startsWith('/orders')) return 'orders';
  if (path.startsWith('/messages')) return 'messages';
  return 'dashboard';
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({});

  // FIX: useMemo garante que 'page' só muda quando o pathname muda de verdade
  const page = useMemo(() => getPageFromPath(location.pathname), [location.pathname]);

  // FIX: useEffect estável — 'page' é primitivo (string), seguro como dependência
  useEffect(() => {
    setQuery('');
    setFilters(PAGE_CONFIG[page].defaultFilters);
  }, [page]);

  const setFilter = <K extends keyof SearchFilters>(key: K, value: SearchFilters[K]) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // FIX: clearFilters lê PAGE_CONFIG diretamente — sem capturar 'config' do render
  const clearFilters = () => {
    setFilters(PAGE_CONFIG[page].defaultFilters);
  };

  return (
    <SearchContext.Provider value={{
      page,
      query,
      setQuery,
      filters,
      setFilter,
      clearFilters,
      availableFilters: PAGE_CONFIG[page].availableFilters,
      placeholder: PAGE_CONFIG[page].placeholder,
    }}>
      {children}
    </SearchContext.Provider>
  );
}

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) throw new Error('useSearch must be used within SearchProvider');
  return context;
};