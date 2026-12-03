import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { usuario, logout, tieneRol } = useAuth();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  function cerrarSesion(): void {
    logout();
    navigate('/login');
  }

  function navegar(): void {
    setMenuAbierto(false);
  }

  return (
    <header className="navbar">
      <div className="navbar-marca">
        <span className="navbar-escudo" aria-hidden="true"><ShieldCheck size={26} /></span>
        <div>
          <strong>SATD</strong>
          <small>Sistema de Apoyo a la Toma de Decisiones</small>
        </div>
      </div>
      <button
        type="button"
        className="navbar-hamburguesa"
        aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
        aria-expanded={menuAbierto}
        onClick={() => setMenuAbierto((v) => !v)}
      >
        {menuAbierto ? <X size={22} /> : <Menu size={22} />}
      </button>
      <nav className={`navbar-enlaces ${menuAbierto ? 'navbar-enlaces-abierto' : ''}`}>
        <NavLink to="/dashboard" onClick={navegar}>Dashboard</NavLink>
        <NavLink to="/incidentes" onClick={navegar}>Incidentes</NavLink>
        <NavLink to="/matriz" onClick={navegar}>Matriz de Riesgo</NavLink>
        <NavLink to="/decisiones" onClick={navegar}>Panel de Decisión</NavLink>
        {tieneRol('admin') && <NavLink to="/bitacora" onClick={navegar}>Bitácora</NavLink>}
      </nav>
      <div className="navbar-usuario">
        {usuario && (
          <span className="badge badge-rol" title={usuario.email}>
            {usuario.nombre} · {usuario.rol}
          </span>
        )}
        <button type="button" className="boton boton-secundario boton-chico" onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}