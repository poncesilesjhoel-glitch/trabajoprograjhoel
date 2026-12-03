import { createContext, useContext, useState, ReactNode } from 'react';
import { api, Usuario } from '../services/api';

interface AuthContextType {
  usuario: Usuario | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  tieneRol: (...roles: Usuario['rol'][]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function leerUsuarioGuardado(): Usuario | null {
  try {
    const crudo = localStorage.getItem('satd_usuario');
    return crudo ? (JSON.parse(crudo) as Usuario) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('satd_token'));
  const [usuario, setUsuario] = useState<Usuario | null>(leerUsuarioGuardado);

  async function login(email: string, password: string): Promise<void> {
    const { data } = await api.post<{ token: string; usuario: Usuario }>('/auth/login', { email, password });
    localStorage.setItem('satd_token', data.token);
    localStorage.setItem('satd_usuario', JSON.stringify(data.usuario));
    setToken(data.token);
    setUsuario(data.usuario);
  }

  function logout(): void {
    localStorage.removeItem('satd_token');
    localStorage.removeItem('satd_usuario');
    setToken(null);
    setUsuario(null);
  }

  function tieneRol(...roles: Usuario['rol'][]): boolean {
    return usuario !== null && roles.includes(usuario.rol);
  }

  return (
    <AuthContext.Provider value={{ usuario, token, login, logout, tieneRol }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return contexto;
}
