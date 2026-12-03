import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  api,
  Incidente,
  calcularNivelRiesgo,
  etiquetasSector,
  etiquetasTipo,
  mensajeError,
} from '../services/api';

const ESCALA = [5, 4, 3, 2, 1];

export default function MatrizRiesgo() {
  const [incidentes, setIncidentes] = useState<Incidente[]>([]);
  const [error, setError] = useState('');
  const [celda, setCelda] = useState<{ probabilidad: number; impacto: number } | null>(null);

  useEffect(() => {
    api
      .get<Incidente[]>('/incidentes')
      .then((r) => setIncidentes(r.data))
      .catch((e) => setError(mensajeError(e)));
  }, []);

  const conteos = useMemo(() => {
    const mapa = new Map<string, Incidente[]>();
    for (const i of incidentes) {
      const clave = `${i.probabilidad}-${i.impacto}`;
      const lista = mapa.get(clave) ?? [];
      lista.push(i);
      mapa.set(clave, lista);
    }
    return mapa;
  }, [incidentes]);

  const seleccionados = celda ? conteos.get(`${celda.probabilidad}-${celda.impacto}`) ?? [] : [];

  return (
    <div className="pagina">
      <div className="pagina-encabezado">
        <div>
          <h1>Matriz de Riesgo 5×5</h1>
          <p className="texto-tenue">
            Probabilidad × Impacto · 1–4 Bajo · 5–9 Medio · 10–16 Alto · 17–25 Crítico.
            Haz clic en una celda para ver sus incidentes.
          </p>
        </div>
        <Link to="/incidentes" className="boton boton-secundario">Ver todos los incidentes</Link>
      </div>

      {error && <p className="aviso-error">{error}</p>}

      <div className="rejilla-dos">
        <section className="tarjeta">
          <div className="matriz-envoltura">
            <div className="matriz-eje-y"><span>Probabilidad →</span></div>
            <div className="matriz">
              <div className="matriz-fila matriz-encabezado">
                <span className="matriz-esquina" />
                {ESCALA.slice().reverse().map((impacto) => (
                  <span key={impacto} className="matriz-cabecera">{impacto}</span>
                ))}
              </div>
              {ESCALA.map((probabilidad) => (
                <div key={probabilidad} className="matriz-fila">
                  <span className="matriz-cabecera">{probabilidad}</span>
                  {ESCALA.slice().reverse().map((impacto) => {
                    const nivel = calcularNivelRiesgo(probabilidad, impacto);
                    const lista = conteos.get(`${probabilidad}-${impacto}`) ?? [];
                    const activa = celda?.probabilidad === probabilidad && celda?.impacto === impacto;
                    return (
                      <button
                        key={impacto}
                        type="button"
                        className={`matriz-celda riesgo-fondo-${nivel.toLowerCase()} ${activa ? 'matriz-celda-activa' : ''}`}
                        onClick={() => setCelda(activa ? null : { probabilidad, impacto })}
                        title={`Probabilidad ${probabilidad}, Impacto ${impacto}: ${nivel} (${lista.length} incidentes)`}
                      >
                        <span className="matriz-puntaje">{probabilidad * impacto}</span>
                        {lista.length > 0 && <span className="matriz-conteo">{lista.length}</span>}
                      </button>
                    );
                  })}
                </div>
              ))}
              <div className="matriz-fila matriz-encabezado">
                <span className="matriz-esquina" />
                <span className="matriz-eje-x" style={{ gridColumn: 'span 5' }}>Impacto →</span>
              </div>
            </div>
          </div>
          <div className="leyenda">
            <span><i className="muestra riesgo-fondo-bajo" /> Bajo</span>
            <span><i className="muestra riesgo-fondo-medio" /> Medio</span>
            <span><i className="muestra riesgo-fondo-alto" /> Alto</span>
            <span><i className="muestra riesgo-fondo-critico" /> Crítico</span>
          </div>
        </section>

        <section className="tarjeta">
          <h2>
            {celda
              ? `Celda P${celda.probabilidad} × I${celda.impacto} · ${calcularNivelRiesgo(celda.probabilidad, celda.impacto)}`
              : 'Selecciona una celda'}
          </h2>
          {!celda && <p className="texto-tenue">Los incidentes de la celda seleccionada aparecerán aquí.</p>}
          {celda && seleccionados.length === 0 && (
            <p className="texto-tenue">No hay incidentes en esta celda.</p>
          )}
          <ul className="lista-incidentes">
            {seleccionados.map((i) => (
              <li key={i.id}>
                <div>
                  <strong>{i.titulo}</strong>
                  <small>
                    {etiquetasTipo[i.tipo]} · {etiquetasSector[i.sector_afectado]} · {i.estado}
                  </small>
                </div>
                <Link className="boton boton-secundario boton-chico" to={`/decisiones?incidente=${i.id}`}>
                  Decisiones
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
