import { FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { mensajeError } from '../services/api';

export default function Login() {
  const { usuario, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  if (usuario) {
    return <Navigate to="/dashboard" replace />;
  }

  async function enviar(evento: FormEvent): Promise<void> {
    evento.preventDefault();
    setError('');
    setCargando(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="login-fondo">
      <div className="tarjeta login-tarjeta">
        <div className="login-encabezado">
          <span className="login-escudo" aria-hidden="true">🛡️</span>
          <h1>SATD</h1>
          <p>Sistema de Apoyo a la Toma de Decisiones para Ciberseguridad en Sectores Críticos</p>
        </div>
        <form onSubmit={enviar} className="formulario">
          <label htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="usuario@satd.local"
            required
            autoComplete="username"
          />
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            autoComplete="current-password"
          />
          {error && <p className="aviso-error">{error}</p>}
          <button type="submit" className="boton boton-primario" disabled={cargando}>
            {cargando ? 'Verificando…' : 'Iniciar sesión'}
          </button>
        </form>
        <div className="login-demo">
          <strong>Cuentas de demostración</strong>
          <ul>
            <li><code>admin@satd.local</code> / <code>Admin123!</code></li>
            <li><code>analista@satd.local</code> / <code>Analista123!</code></li>
            <li><code>operador@satd.local</code> / <code>Operador123!</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
