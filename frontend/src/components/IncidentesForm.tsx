import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  api,
  ActivoCritico,
  Incidente,
  IncidenteCrear,
  TipoIncidente,
  Sector,
  EstadoIncidente,
  TIPOS_INCIDENTE,
  SECTORES,
  ESTADOS_INCIDENTE,
  etiquetasSector,
  etiquetasTipo,
  etiquetasEstado,
  calcularNivelRiesgo,
  mensajeError,
} from '../services/api';

const ESCALA = [1, 2, 3, 4, 5];
const ETIQUETAS_ESCALA: Record<number, string> = {
  1: '1 · Muy baja',
  2: '2 · Baja',
  3: '3 · Media',
  4: '4 · Alta',
  5: '5 · Muy alta',
};

export default function IncidentesForm() {
  const { id } = useParams<{ id: string }>();
  const editando = Boolean(id);
  const navigate = useNavigate();

  const [activos, setActivos] = useState<ActivoCritico[]>([]);
  const [titulo, setTitulo] = useState('');
  const [tipo, setTipo] = useState<TipoIncidente>('ransomware');
  const [descripcion, setDescripcion] = useState('');
  const [probabilidad, setProbabilidad] = useState(3);
  const [impacto, setImpacto] = useState(3);
  const [estado, setEstado] = useState<EstadoIncidente>('activo');
  const [sector, setSector] = useState<Sector>('energia');
  const [activoId, setActivoId] = useState<string>('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    api.get<ActivoCritico[]>('/activos').then((r) => setActivos(r.data)).catch(() => undefined);
    if (editando) {
      api
        .get<Incidente>(`/incidentes/${id}`)
        .then((r) => {
          const i = r.data;
          setTitulo(i.titulo);
          setTipo(i.tipo);
          setDescripcion(i.descripcion ?? '');
          setProbabilidad(i.probabilidad);
          setImpacto(i.impacto);
          setEstado(i.estado);
          setSector(i.sector_afectado);
          setActivoId(i.activo_id ? String(i.activo_id) : '');
        })
        .catch((e) => setError(mensajeError(e)));
    }
  }, [id, editando]);

  const nivel = calcularNivelRiesgo(probabilidad, impacto);

  async function enviar(evento: FormEvent): Promise<void> {
    evento.preventDefault();
    setError('');
    setGuardando(true);
    const datos: IncidenteCrear = {
      titulo,
      tipo,
      descripcion: descripcion || undefined,
      probabilidad,
      impacto,
      estado,
      sector_afectado: sector,
      activo_id: activoId ? Number(activoId) : null,
    };
    try {
      if (editando) {
        await api.put(`/incidentes/${id}`, datos);
      } else {
        await api.post('/incidentes', datos);
      }
      navigate('/incidentes');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="pagina">
      <div className="pagina-encabezado">
        <div>
          <h1>{editando ? `Editar incidente #${id}` : 'Nuevo incidente'}</h1>
          <p className="texto-tenue">El nivel de riesgo se calcula automáticamente con la matriz 5×5</p>
        </div>
        <Link to="/incidentes" className="boton boton-secundario">← Volver al listado</Link>
      </div>

      <form onSubmit={enviar} className="tarjeta formulario formulario-ancho">
        <label htmlFor="titulo">Título *</label>
        <input
          id="titulo"
          value={titulo}
          onChange={(e) => setTitulo(e.target.value)}
          maxLength={200}
          required
          placeholder="Ej.: Ransomware en red hospitalaria"
        />

        <div className="formulario-rejilla">
          <div>
            <label htmlFor="tipo">Tipo de incidente *</label>
            <select id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoIncidente)}>
              {TIPOS_INCIDENTE.map((t) => <option key={t} value={t}>{etiquetasTipo[t]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="sector">Sector afectado *</label>
            <select id="sector" value={sector} onChange={(e) => setSector(e.target.value as Sector)}>
              {SECTORES.map((s) => <option key={s} value={s}>{etiquetasSector[s]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="activo">Activo crítico</label>
            <select id="activo" value={activoId} onChange={(e) => setActivoId(e.target.value)}>
              <option value="">Sin activo asociado</option>
              {activos.map((a) => (
                <option key={a.id} value={a.id}>{a.nombre} ({etiquetasSector[a.sector]})</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="estado">Estado</label>
            <select id="estado" value={estado} onChange={(e) => setEstado(e.target.value as EstadoIncidente)}>
              {ESTADOS_INCIDENTE.map((s) => <option key={s} value={s}>{etiquetasEstado[s]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="probabilidad">Probabilidad (1–5) *</label>
            <select
              id="probabilidad"
              value={probabilidad}
              onChange={(e) => setProbabilidad(Number(e.target.value))}
            >
              {ESCALA.map((n) => <option key={n} value={n}>{ETIQUETAS_ESCALA[n]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="impacto">Impacto (1–5) *</label>
            <select id="impacto" value={impacto} onChange={(e) => setImpacto(Number(e.target.value))}>
              {ESCALA.map((n) => <option key={n} value={n}>{ETIQUETAS_ESCALA[n]}</option>)}
            </select>
          </div>
        </div>

        <div className={`vista-riesgo riesgo-${nivel.toLowerCase()}`}>
          Riesgo calculado: <strong>{nivel}</strong> (puntaje {probabilidad * impacto}/25)
        </div>

        <label htmlFor="descripcion">Descripción</label>
        <textarea
          id="descripcion"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          rows={4}
          placeholder="Detalles del incidente, sistemas afectados, indicadores observados…"
        />

        {error && <p className="aviso-error">{error}</p>}

        <div className="formulario-acciones">
          <button type="submit" className="boton boton-primario" disabled={guardando}>
            {guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Registrar incidente'}
          </button>
          <Link to="/incidentes" className="boton boton-secundario">Cancelar</Link>
        </div>
      </form>
    </div>
  );
}
