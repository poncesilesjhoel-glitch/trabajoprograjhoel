import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Lightbulb } from 'lucide-react';
import {
  api,
  Incidente,
  Decision,
  Recomendacion,
  ACCIONES_TOMADAS,
  etiquetasAccion,
  etiquetasSector,
  etiquetasTipo,
  etiquetasEstado,
  mensajeError,
} from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function PanelDecision() {
  const { tieneRol } = useAuth();
  const puedeDecidir = tieneRol('admin', 'analista');
  const [parametros, setParametros] = useSearchParams();

  const [incidentes, setIncidentes] = useState<Incidente[]>([]);
  const [decisiones, setDecisiones] = useState<Decision[]>([]);
  const [recomendacion, setRecomendacion] = useState<Recomendacion | null>(null);
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [decisionTexto, setDecisionTexto] = useState('');
  const [justificacion, setJustificacion] = useState('');
  const [accionTomada, setAccionTomada] = useState('');
  const [guardando, setGuardando] = useState(false);

  const seleccionadoId = parametros.get('incidente') ? Number(parametros.get('incidente')) : null;
  const seleccionado = incidentes.find((i) => i.id === seleccionadoId) ?? null;

  useEffect(() => {
    api
      .get<Incidente[]>('/incidentes')
      .then((r) => {
        setIncidentes(r.data);
        if (!parametros.get('incidente') && r.data.length > 0) {
          setParametros({ incidente: String(r.data[0].id) }, { replace: true });
        }
      })
      .catch((e) => setError(mensajeError(e)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cargarDecisiones = useCallback(() => {
    if (!seleccionadoId) return;
    api
      .get<Decision[]>(`/decisiones/incidente/${seleccionadoId}`)
      .then((r) => setDecisiones(r.data))
      .catch((e) => setError(mensajeError(e)));
  }, [seleccionadoId]);

  useEffect(() => {
    cargarDecisiones();
  }, [cargarDecisiones]);

  useEffect(() => {
    setRecomendacion(null);
    if (!seleccionadoId) return;
    api
      .get<Recomendacion>(`/incidentes/${seleccionadoId}/recomendacion`)
      .then((r) => setRecomendacion(r.data))
      .catch(() => undefined);
  }, [seleccionadoId]);

  async function enviar(evento: FormEvent): Promise<void> {
    evento.preventDefault();
    if (!seleccionadoId) return;
    setError('');
    setExito('');
    setGuardando(true);
    try {
      await api.post('/decisiones', {
        incidente_id: seleccionadoId,
        decision_texto: decisionTexto,
        justificacion,
        accion_tomada: accionTomada,
      });
      setDecisionTexto('');
      setJustificacion('');
      setAccionTomada('');
      setExito('Decisión registrada correctamente y anotada en la bitácora.');
      cargarDecisiones();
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
          <h1>Panel de Decisión</h1>
          <p className="texto-tenue">Documenta decisiones y acciones por incidente con su justificación</p>
        </div>
      </div>

      {error && <p className="aviso-error">{error}</p>}
      {exito && <p className="aviso-exito">{exito}</p>}

      <div className="panel-decision">
        <aside className="tarjeta panel-lista">
          <h2>Incidentes</h2>
          <ul>
            {incidentes.map((i) => (
              <li key={i.id}>
                <button
                  type="button"
                  className={`panel-item ${i.id === seleccionadoId ? 'panel-item-activo' : ''}`}
                  onClick={() => setParametros({ incidente: String(i.id) })}
                >
                  <span className={`badge riesgo-${i.nivel_riesgo.toLowerCase()}`}>{i.nivel_riesgo}</span>
                  <span className="panel-item-titulo">{i.titulo}</span>
                  <small>{etiquetasEstado[i.estado]}</small>
                </button>
              </li>
            ))}
            {incidentes.length === 0 && <p className="texto-tenue">No hay incidentes registrados.</p>}
          </ul>
        </aside>

        <div className="panel-detalle">
          {seleccionado && (
            <section className="tarjeta">
              <div className="panel-detalle-encabezado">
                <h2>{seleccionado.titulo}</h2>
                <span className={`badge riesgo-${seleccionado.nivel_riesgo.toLowerCase()}`}>
                  {seleccionado.nivel_riesgo} · {seleccionado.probabilidad * seleccionado.impacto}/25
                </span>
              </div>
              <dl className="detalle-campos">
                <div><dt>Tipo</dt><dd>{etiquetasTipo[seleccionado.tipo]}</dd></div>
                <div><dt>Sector</dt><dd>{etiquetasSector[seleccionado.sector_afectado]}</dd></div>
                <div><dt>Activo</dt><dd>{seleccionado.activo_nombre ?? '—'}</dd></div>
                <div><dt>Estado</dt><dd>{etiquetasEstado[seleccionado.estado]}</dd></div>
                <div><dt>Probabilidad</dt><dd>{seleccionado.probabilidad}/5</dd></div>
                <div><dt>Impacto</dt><dd>{seleccionado.impacto}/5</dd></div>
              </dl>
              {seleccionado.descripcion && <p className="detalle-descripcion">{seleccionado.descripcion}</p>}
            </section>
          )}

          {recomendacion && (
            <section className="tarjeta recomendacion">
              <h2><Lightbulb size={18} aria-hidden="true" /> Recomendación del sistema</h2>
              <p>{recomendacion.recomendacion}</p>
              <small className="texto-tenue">
                Generada para {etiquetasTipo[recomendacion.tipo]} con riesgo {recomendacion.nivel_riesgo} ({recomendacion.puntaje}/25)
              </small>
            </section>
          )}

          <section className="tarjeta">
            <h2>Decisiones registradas ({decisiones.length})</h2>
            {decisiones.length === 0 && <p className="texto-tenue">Aún no hay decisiones para este incidente.</p>}
            <ul className="lista-decisiones">
              {decisiones.map((d) => (
                <li key={d.id}>
                  <div className="decision-cabecera">
                    <strong>{d.accion_tomada}</strong>
                    <small>{d.usuario_nombre} · {new Date(d.created_at).toLocaleString('es')}</small>
                  </div>
                  <p>{d.decision_texto}</p>
                  <p className="texto-tenue"><em>Justificación:</em> {d.justificacion}</p>
                </li>
              ))}
            </ul>
          </section>

          {puedeDecidir && seleccionado && (
            <form onSubmit={enviar} className="tarjeta formulario">
              <h2>Registrar nueva decisión</h2>
              <label htmlFor="decision">Decisión *</label>
              <textarea
                id="decision"
                value={decisionTexto}
                onChange={(e) => setDecisionTexto(e.target.value)}
                rows={3}
                required
                placeholder="Ej.: Aislar el segmento afectado y activar el plan de continuidad"
              />
              <label htmlFor="justificacion">Justificación *</label>
              <textarea
                id="justificacion"
                value={justificacion}
                onChange={(e) => setJustificacion(e.target.value)}
                rows={3}
                required
                placeholder="Ej.: Riesgo crítico con impacto directo en servicios esenciales"
              />
              <label htmlFor="accion">Acción tomada *</label>
              <select
                id="accion"
                value={accionTomada}
                onChange={(e) => setAccionTomada(e.target.value)}
                required
              >
                <option value="">Selecciona una acción…</option>
                {ACCIONES_TOMADAS.map((a) => (
                  <option key={a} value={a}>{etiquetasAccion[a]}</option>
                ))}
              </select>
              <button type="submit" className="boton boton-primario" disabled={guardando}>
                {guardando ? 'Registrando…' : 'Registrar decisión'}
              </button>
            </form>
          )}
          {!puedeDecidir && (
            <p className="texto-tenue">Tu rol es de solo lectura: no puedes registrar decisiones.</p>
          )}
        </div>
      </div>
    </div>
  );
}
