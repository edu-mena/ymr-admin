import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Admin {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

interface AuthContextType {
  admin: Admin | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ✅ URL do backend principal (SEM espaços no final)
const API_URL = import.meta.env.VITE_API_URL?.trim() || 
  'https://violet-moose-215968.hostingersite.com/backend';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Verificar token salvo ao carregar a aplicação
  useEffect(() => {
    const savedToken = localStorage.getItem('admin_token');
    const savedAdmin = localStorage.getItem('admin_user');
    
    if (savedToken && savedAdmin) {
      try {
        setToken(savedToken);
        setAdmin(JSON.parse(savedAdmin));
      } catch (e) {
        // Se houver erro ao parsear, limpar dados inválidos
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
      }
    }
    setIsLoading(false);
  }, []);

  // Função de login
  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({ email, password }),
        signal: AbortSignal.timeout(10000) // Timeout de 10 segundos
      });
      
      const result = await response.json();
      
      // ✅ Formato CORRETO: backend retorna access_token e user
      if (response.ok && result.access_token && result.user) {
        // Verifica se é admin
        if (result.user.role !== 'admin') {
          return { success: false, error: 'Acesso reservado a administradores' };
        }
        
        setToken(result.access_token);
        setAdmin({
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          role: result.user.role,
          avatar: result.user.avatar
        });
        
        localStorage.setItem('admin_token', result.access_token);
        localStorage.setItem('admin_user', JSON.stringify({
          id: result.user.id,
          name: result.user.name,
          email: result.user.email,
          role: result.user.role,
          avatar: result.user.avatar
        }));
        
        return { success: true };
      }
      
      // Retorna mensagem de erro específica do backend
      return { 
        success: false, 
        error: result.error || 'Credenciais inválidas' 
      };
      
    } catch (error: any) {
      console.error('Login error:', error);
      
      if (error.name === 'TimeoutError' || error.name === 'AbortError') {
        return { success: false, error: 'Tempo de conexão esgotado. Verifica tua internet.' };
      }
      if (error.message?.includes('Failed to fetch')) {
        return { success: false, error: 'Não foi possível conectar ao servidor.' };
      }
      
      return { success: false, error: 'Erro de conexão. Tenta novamente.' };
    }
  };

  // Função de logout
  const logout = () => {
    setToken(null);
    setAdmin(null);
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
  };

  return (
    <AuthContext.Provider value={{
      admin,
      token,
      isLoading,
      login,
      logout,
      isAuthenticated: !!token && !!admin
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};