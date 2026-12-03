import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  api,
  Incidente,
  EstadoIncidente,
  ESTADOS_INCIDENTE,
  SECTORES,
  NIVELES_RIESGO,
  TIPOS_INCIDENTE,
  etiquetasSector,
  etiquetasTipo,
  etiquetasEstado,
  mensajeError,
} from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function IncidentesList() {
  const { tieneRol } = useAuth();
  const puedeEditar = tieneRol('admin', 'analista');
  const puedeEliminar = tieneRol('admin');

  const [incidentes, setIncidentes] = useState<Incidente[]>([]);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroSector, setFiltroSector] = useState('');
  const [filtroRiesgo, setFiltroRiesgo] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('');
  const [busqueda, setBusqueda] = useState('');

  const cargar = useCallback(() => {
    setCargando(true);
    const parametros: Record<string, string> = {};
    if (filtroEstado) parametros.estado = filtroEstado;
    if (filtroSector) parametros.sector = filtroSector;
    if (filtroRiesgo) parametros.nivel_riesgo = filtroRiesgo;
    if (filtroTipo) parametros.tipo = filtroTipo;
    if (busqueda.trim()) parametros.busqueda = busqueda.trim();
    api
      .get<Incidente[]>('/incidentes', { params: parametros })
      .then((r) => {
        setIncidentes(r.data);
        setError('');
      })
      .catch((e) => setError(mensajeError(e)))
      .finally(() => setCargando(false));
  }, [filtroEstado, filtroSector, filtroRiesgo, filtroTipo, busqueda]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  async function cambiarEstado(id: number, estado: EstadoIncidente): Promise<void> {
    try {
      await api.patch(`/incidentes/${id}/estado`, { estado });
      cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  async function eliminar(incidente: Incidente): Promise<void> {
    if (!window.confirm(`¿Eliminar el incidente "${incidente.titulo}" y sus decisiones asociadas?`)) return;
    try {
      await api.delete(`/incidentes/${incidente.id}`);
      cargar();
    } catch (e) {
      setError(mensajeError(e));
    }
  }

  return (
    <div className="pagina">
      <div className="pagina-encabezado">
        <div>
          <h1>Incidentes</h1>
          <p className="texto-tenue">Registro y seguimiento de incidentes de ciberseguridad</p>
        </div>
        {puedeEditar && (
          <Link to="/incidentes/nuevo" className="boton boton-primario">+ Nuevo incidente</Link>
        )}
      </div>

      <div className="tarjeta filtros">
        <input
          type="search"
          placeholder="Buscar por título o descripción…"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          aria-label="Buscar incidentes"
        />
        <select value={filtroTipo} onChange={(e) => setFiltroTipo(e.target.value)} aria-label="Filtrar por tipo">
          <option value="">Todos los tipos</option>
          {TIPOS_INCIDENTE.map((t) => <option key={t} value={t}>{etiquetasTipo[t]}</option>)}
        </select>
        <select value={filtroEstado} onChange={(e) => setFiltroEstado(e.target.value)} aria-label="Filtrar por estado">
          <option value="">Todos los estados</option>
          {ESTADOS_INCIDENTE.map((e) => <option key={e} value={e}>{etiquetasEstado[e]}</option>)}
        </select>
        <select value={filtroSector} onChange={(e) => setFiltroSector(e.target.value)} aria-label="Filtrar por sector">
          <option value="">Todos los sectores</option>
          {SECTORES.map((s) => <option key={s} value={s}>{etiquetasSector[s]}</option>)}
        </select>
        <select value={filtroRiesgo} onChange={(e) => setFiltroRiesgo(e.target.value)} aria-label="Filtrar por riesgo">
          <option value="">Todos los riesgos</option>
          {NIVELES_RIESGO.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>

      {error && <p className="aviso-error">{error}</p>}

      <div className="tarjeta tabla-envoltura">
        <table className="tabla">
          <thead>
            <tr>
              <th>#</th>
              <th>Título</th>
              <th>Tipo</th>
              <th>Sector</th>
              <th>P × I</th>
              <th>Riesgo</th>
              <th>Estado</th>
              <th>Activo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando && (
              <tr><td colSpan={9} className="texto-tenue">Cargando…</td></tr>
            )}
            {!cargando && incidentes.length === 0 && (
              <tr><td colSpan={9} className="texto-tenue">No hay incidentes que coincidan con los filtros</td></tr>
            )}
            {!cargando && incidentes.map((i) => (
              <tr key={i.id}>
                <td>{i.id}</td>
                <td className="celda-titulo">
                  <Link to={`/decisiones?incidente=${i.id}`} title="Ver detalle y decisiones">{i.titulo}</Link>
                </td>
                <td>{etiquetasTipo[i.tipo]}</td>
                <td>{etiquetasSector[i.sector_afectado]}</td>
                <td>{i.probabilidad} × {i.impacto} = {i.probabilidad * i.impacto}</td>
                <td><span className={`badge riesgo-${i.nivel_riesgo.toLowerCase()}`}>{i.nivel_riesgo}</span></td>
                <td>
                  {puedeEditar ? (
                    <select
                      className="select-estado"
                      value={i.estado}
                      onChange={(e) => cambiarEstado(i.id, e.target.value as EstadoIncidente)}
                      aria-label={`Estado del incidente ${i.id}`}
                    >
                      {ESTADOS_INCIDENTE.map((e) => <option key={e} value={e}>{etiquetasEstado[e]}</option>)}
                    </select>
                  ) : (
                    <span className={`badge estado-${i.estado}`}>{etiquetasEstado[i.estado]}</span>
                  )}
                </td>
                <td>{i.activo_nombre ?? '—'}</td>
                <td className="celda-acciones">
                  <Link className="boton boton-secundario boton-chico" to={`/decisiones?incidente=${i.id}`}>
                    Ver detalle
                  </Link>
                  {puedeEditar && (
                    <Link className="boton boton-secundario boton-chico" to={`/incidentes/${i.id}/editar`}>
                      Editar
                    </Link>
                  )}
                  {puedeEliminar && (
                    <button type="button" className="boton boton-peligro boton-chico" onClick={() => eliminar(i)}>
                      Eliminar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
