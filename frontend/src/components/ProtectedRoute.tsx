import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { NombreRol } from '../services/api';

interface ProtectedRouteProps {
  roles?: NombreRol[];
}

export default function ProtectedRoute({ roles }: ProtectedRouteProps) {
  const { usuario } = useAuth();

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(usuario.rol)) {
    return (
      <div className="pagina">
        <div className="tarjeta aviso-error">
          <h2>Acceso restringido</h2>
          <p>Tu rol ({usuario.rol}) no tiene permisos para ver esta sección.</p>
        </div>
      </div>
    );
  }
  return <Outlet />;
}
