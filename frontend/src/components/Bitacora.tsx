import { useCallback, useEffect, useState } from 'react';
import { api, EntradaBitacora, Usuario, mensajeError } from '../services/api';

export default function Bitacora() {
  const [entradas, setEntradas] = useState<EntradaBitacora[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [filtroAccion, setFiltroAccion] = useState('');
  const [filtroUsuario, setFiltroUsuario] = useState('');
  const [limite, setLimite] = useState(100);

  useEffect(() => {
    api.get<Usuario[]>('/auth/usuarios').then((r) => setUsuarios(r.data)).catch(() => undefined);
  }, []);

  const cargar = useCallback(() => {
    setCargando(true);
    const parametros: Record<string, string | number> = { limite };
    if (filtroAccion.trim()) parametros.accion = filtroAccion.trim();
    if (filtroUsuario) parametros.usuario_id = filtroUsuario;
    api
      .get<EntradaBitacora[]>('/bitacora', { params: parametros })
      .then((r) => {
        setEntradas(r.data);
        setError('');
      })
      .catch((e) => setError(mensajeError(e)))
      .finally(() => setCargando(false));
  }, [filtroAccion, filtroUsuario, limite]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  return (
    <div className="pagina">
      <div className="pagina-encabezado">
        <div>
          <h1>Bitácora de auditoría</h1>
          <p className="texto-tenue">Registro de acciones de los usuarios (solo administradores)</p>
        </div>
        <button type="button" className="boton boton-secundario" onClick={cargar}>Actualizar</button>
      </div>

      <div className="tarjeta filtros">
        <input
          type="search"
          placeholder="Filtrar por acción…"
          value={filtroAccion}
          onChange={(e) => setFiltroAccion(e.target.value)}
          aria-label="Filtrar por acción"
        />
        <select value={filtroUsuario} onChange={(e) => setFiltroUsuario(e.target.value)} aria-label="Filtrar por usuario">
          <option value="">Todos los usuarios</option>
          {usuarios.map((u) => (
            <option key={u.id} value={u.id}>{u.nombre} ({u.rol})</option>
          ))}
        </select>
        <select value={limite} onChange={(e) => setLimite(Number(e.target.value))} aria-label="Cantidad de registros">
          <option value={50}>Últimas 50</option>
          <option value={100}>Últimas 100</option>
          <option value={200}>Últimas 200</option>
          <option value={500}>Últimas 500</option>
        </select>
      </div>

      {error && <p className="aviso-error">{error}</p>}

      <div className="tarjeta tabla-envoltura">
        <table className="tabla">
          <thead>
            <tr>
              <th>#</th>
              <th>Fecha</th>
              <th>Usuario</th>
              <th>Acción</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {cargando && <tr><td colSpan={5} className="texto-tenue">Cargando…</td></tr>}
            {!cargando && entradas.length === 0 && (
              <tr><td colSpan={5} className="texto-tenue">Sin registros</td></tr>
            )}
            {!cargando && entradas.map((b) => (
              <tr key={b.id}>
                <td>{b.id}</td>
                <td className="celda-fecha">{new Date(b.created_at).toLocaleString('es')}</td>
                <td>
                  <strong>{b.usuario_nombre}</strong>
                  <small className="texto-tenue"> {b.usuario_email}</small>
                </td>
                <td>{b.accion}</td>
                <td className="texto-tenue">{b.detalle ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
