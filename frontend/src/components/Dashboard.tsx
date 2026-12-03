import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Activity, AlertOctagon, AlertTriangle } from 'lucide-react';
import {
  api,
  Estadisticas,
  mensajeError,
  etiquetasSector,
  etiquetasEstado,
  Sector,
} from '../services/api';

const COLORES_RIESGO: Record<string, string> = {
  Bajo: '#22c55e',
  Medio: '#eab308',
  Alto: '#ea580c',
  Critico: '#dc2626',
};

const ESTILO_TOOLTIP = {
  background: '#151f36',
  border: '1px solid #26334f',
  borderRadius: 8,
  color: '#e6edf7',
};

export default function Dashboard() {
  const [datos, setDatos] = useState<Estadisticas | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get<Estadisticas>('/dashboard')
      .then((r) => setDatos(r.data))
      .catch((e) => setError(mensajeError(e)));
  }, []);

  if (error) {
    return <div className="pagina"><p className="aviso-error">{error}</p></div>;
  }
  if (!datos) {
    return <div className="pagina"><p className="texto-tenue">Cargando estadísticas…</p></div>;
  }

  const totalCritico = datos.por_nivel_riesgo.find((r) => r.nivel_riesgo === 'Critico')?.total ?? 0;
  const totalAlto = datos.por_nivel_riesgo.find((r) => r.nivel_riesgo === 'Alto')?.total ?? 0;
  const porRiesgo = ['Bajo', 'Medio', 'Alto', 'Critico'].map((nivel) => ({
    nombre: nivel,
    total: datos.por_nivel_riesgo.find((r) => r.nivel_riesgo === nivel)?.total ?? 0,
  }));
  const porSector = datos.por_sector.map((s) => ({
    sector: etiquetasSector[s.sector as Sector] ?? s.sector,
    total: s.total,
  }));

  return (
    <div className="pagina">
      <div className="pagina-encabezado">
        <h1>Dashboard</h1>
        <p className="texto-tenue">Panorama general de incidentes en sectores críticos</p>
      </div>

      <div className="rejilla-tarjetas">
        <div className="tarjeta tarjeta-kpi">
          <span className="kpi-icono"><Activity size={20} aria-hidden="true" /></span>
          <span className="kpi-valor">{datos.incidentes_abiertos}</span>
          <span className="kpi-etiqueta">Incidentes activos</span>
        </div>
        <div className="tarjeta tarjeta-kpi kpi-critico">
          <span className="kpi-icono"><AlertOctagon size={20} aria-hidden="true" /></span>
          <span className="kpi-valor">{totalCritico}</span>
          <span className="kpi-etiqueta">Nivel Crítico</span>
        </div>
        <div className="tarjeta tarjeta-kpi kpi-alto">
          <span className="kpi-icono"><AlertTriangle size={20} aria-hidden="true" /></span>
          <span className="kpi-valor">{totalAlto}</span>
          <span className="kpi-etiqueta">Nivel Alto</span>
        </div>
        <div className="tarjeta tarjeta-kpi">
          <span className="kpi-valor">{datos.total_incidentes}</span>
          <span className="kpi-etiqueta">Incidentes registrados</span>
        </div>
      </div>

      <div className="rejilla-dos">
        <section className="tarjeta">
          <h2>Incidentes por sector</h2>
          <div className="grafico">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={porSector} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#26334f" />
                <XAxis dataKey="sector" tick={{ fill: '#93a1bd', fontSize: 11 }} interval={0} angle={-12} textAnchor="end" height={50} />
                <YAxis allowDecimals={false} tick={{ fill: '#93a1bd', fontSize: 12 }} />
                <Tooltip contentStyle={ESTILO_TOOLTIP} cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }} />
                <Bar dataKey="total" name="Incidentes" fill="#38bdf8" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="tarjeta">
          <h2>Distribución por nivel de riesgo</h2>
          <div className="grafico">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={porRiesgo}
                  dataKey="total"
                  nameKey="nombre"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  stroke="#0b1220"
                >
                  {porRiesgo.map((entrada) => (
                    <Cell key={entrada.nombre} fill={COLORES_RIESGO[entrada.nombre]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={ESTILO_TOOLTIP} />
                <Legend formatter={(valor) => <span style={{ color: '#e6edf7' }}>{valor}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="tarjeta">
        <h2>Incidentes recientes</h2>
        <div className="tabla-envoltura">
          <table className="tabla">
            <thead>
              <tr>
                <th>Título</th>
                <th>Riesgo</th>
                <th>Estado</th>
                <th>Sector</th>
              </tr>
            </thead>
            <tbody>
              {datos.recientes.map((i) => (
                <tr key={i.id}>
                  <td><Link to={`/decisiones?incidente=${i.id}`}>{i.titulo}</Link></td>
                  <td><span className={`badge riesgo-${i.nivel_riesgo.toLowerCase()}`}>{i.nivel_riesgo}</span></td>
                  <td>{etiquetasEstado[i.estado]}</td>
                  <td>{etiquetasSector[i.sector_afectado]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export { COLORES_RIESGO };