import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database';
import {
  IncidenteConRelaciones,
  IncidenteCrear,
  IncidenteActualizar,
  EstadoIncidente,
  TipoIncidente,
  NivelRiesgo,
  calcularNivelRiesgo,
  TIPOS_INCIDENTE,
  SECTORES,
  ESTADOS_INCIDENTE,
} from '../models/Incidente';

export interface FiltrosIncidente {
  estado?: string;
  sector?: string;
  nivel_riesgo?: string;
  tipo?: string;
  busqueda?: string;
}

const SELECT_INCIDENTE = `
  SELECT i.*, a.nombre AS activo_nombre, u.nombre AS usuario_nombre
  FROM incidentes i
  LEFT JOIN activos_criticos a ON a.id = i.activo_id
  LEFT JOIN usuarios u ON u.id = i.usuario_id`;

function validarDatos(datos: IncidenteCrear | IncidenteActualizar, parcial: boolean): void {
  const requeridos: (keyof IncidenteCrear)[] = ['titulo', 'tipo', 'probabilidad', 'impacto', 'sector_afectado'];
  if (!parcial) {
    for (const campo of requeridos) {
      if (datos[campo] === undefined || datos[campo] === null || datos[campo] === '') {
        throw Object.assign(new Error(`El campo ${campo} es obligatorio`), { name: 'ValidationError' });
      }
    }
  }
  if (datos.titulo !== undefined && (typeof datos.titulo !== 'string' || datos.titulo.trim().length === 0 || datos.titulo.length > 200)) {
    throw Object.assign(new Error('titulo debe ser texto no vacío de máximo 200 caracteres'), { name: 'ValidationError' });
  }
  if (datos.tipo !== undefined && !TIPOS_INCIDENTE.includes(datos.tipo)) {
    throw Object.assign(new Error(`tipo inválido. Tipos permitidos: ${TIPOS_INCIDENTE.join(', ')}`), { name: 'ValidationError' });
  }
  if (datos.sector_afectado !== undefined && !SECTORES.includes(datos.sector_afectado)) {
    throw Object.assign(new Error(`sector_afectado inválido. Sectores: ${SECTORES.join(', ')}`), { name: 'ValidationError' });
  }
  if (datos.estado !== undefined && !ESTADOS_INCIDENTE.includes(datos.estado)) {
    throw Object.assign(new Error(`estado inválido. Estados: ${ESTADOS_INCIDENTE.join(', ')}`), { name: 'ValidationError' });
  }
  for (const campo of ['probabilidad', 'impacto'] as const) {
    const valor = datos[campo];
    if (valor !== undefined && (!Number.isInteger(valor) || valor < 1 || valor > 5)) {
      throw Object.assign(new Error(`${campo} debe ser un entero entre 1 y 5`), { name: 'ValidationError' });
    }
  }
}

async function validarActivo(activoId: number | null | undefined): Promise<void> {
  if (activoId === undefined || activoId === null) return;
  const [filas] = await pool.query<RowDataPacket[]>('SELECT id FROM activos_criticos WHERE id = ?', [activoId]);
  if (filas.length === 0) {
    throw Object.assign(new Error('El activo crítico indicado no existe'), { name: 'ValidationError' });
  }
}

export async function listar(filtros: FiltrosIncidente): Promise<IncidenteConRelaciones[]> {
  const condiciones: string[] = [];
  const parametros: unknown[] = [];
  if (filtros.estado) {
    condiciones.push('i.estado = ?');
    parametros.push(filtros.estado);
  }
  if (filtros.sector) {
    condiciones.push('i.sector_afectado = ?');
    parametros.push(filtros.sector);
  }
  if (filtros.nivel_riesgo) {
    condiciones.push('i.nivel_riesgo = ?');
    parametros.push(filtros.nivel_riesgo);
  }
  if (filtros.tipo) {
    condiciones.push('i.tipo = ?');
    parametros.push(filtros.tipo);
  }
  if (filtros.busqueda) {
    condiciones.push('(i.titulo LIKE ? OR i.descripcion LIKE ?)');
    parametros.push(`%${filtros.busqueda}%`, `%${filtros.busqueda}%`);
  }
  const where = condiciones.length > 0 ? ` WHERE ${condiciones.join(' AND ')}` : '';
  const [filas] = await pool.query<RowDataPacket[]>(
    `${SELECT_INCIDENTE}${where} ORDER BY i.created_at DESC, i.id DESC`,
    parametros
  );
  return filas as IncidenteConRelaciones[];
}

export async function obtenerPorId(id: number): Promise<IncidenteConRelaciones> {
  const [filas] = await pool.query<RowDataPacket[]>(`${SELECT_INCIDENTE} WHERE i.id = ?`, [id]);
  if (filas.length === 0) {
    throw Object.assign(new Error('Incidente no encontrado'), { name: 'NotFoundError' });
  }
  return filas[0] as IncidenteConRelaciones;
}

export async function crear(datos: IncidenteCrear, usuarioId: number): Promise<IncidenteConRelaciones> {
  validarDatos(datos, false);
  await validarActivo(datos.activo_id);
  const nivelRiesgo = calcularNivelRiesgo(datos.probabilidad, datos.impacto);
  const [resultado] = await pool.query<ResultSetHeader>(
    `INSERT INTO incidentes
       (titulo, tipo, descripcion, probabilidad, impacto, nivel_riesgo, estado, sector_afectado, activo_id, usuario_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      datos.titulo.trim(),
      datos.tipo,
      datos.descripcion ?? null,
      datos.probabilidad,
      datos.impacto,
      nivelRiesgo,
      datos.estado ?? 'activo',
      datos.sector_afectado,
      datos.activo_id ?? null,
      usuarioId,
    ]
  );
  return obtenerPorId(resultado.insertId);
}

export async function actualizar(id: number, datos: IncidenteActualizar): Promise<IncidenteConRelaciones> {
  const actual = await obtenerPorId(id);
  validarDatos(datos, true);
  await validarActivo(datos.activo_id);
  const probabilidad = datos.probabilidad ?? actual.probabilidad;
  const impacto = datos.impacto ?? actual.impacto;
  const nivelRiesgo = calcularNivelRiesgo(probabilidad, impacto);
  await pool.query(
    `UPDATE incidentes SET
       titulo = ?, tipo = ?, descripcion = ?, probabilidad = ?, impacto = ?,
       nivel_riesgo = ?, estado = ?, sector_afectado = ?, activo_id = ?
     WHERE id = ?`,
    [
      datos.titulo?.trim() ?? actual.titulo,
      datos.tipo ?? actual.tipo,
      datos.descripcion !== undefined ? datos.descripcion : actual.descripcion,
      probabilidad,
      impacto,
      nivelRiesgo,
      datos.estado ?? actual.estado,
      datos.sector_afectado ?? actual.sector_afectado,
      datos.activo_id !== undefined ? datos.activo_id : actual.activo_id,
      id,
    ]
  );
  return obtenerPorId(id);
}

export async function cambiarEstado(id: number, estado: EstadoIncidente): Promise<IncidenteConRelaciones> {
  if (!ESTADOS_INCIDENTE.includes(estado)) {
    throw Object.assign(new Error(`estado inválido. Estados: ${ESTADOS_INCIDENTE.join(', ')}`), { name: 'ValidationError' });
  }
  await obtenerPorId(id);
  await pool.query('UPDATE incidentes SET estado = ? WHERE id = ?', [estado, id]);
  return obtenerPorId(id);
}

export async function eliminar(id: number): Promise<void> {
  await obtenerPorId(id);
  const conexion = await pool.getConnection();
  try {
    await conexion.beginTransaction();
    await conexion.query('DELETE FROM decisiones WHERE incidente_id = ?', [id]);
    await conexion.query('DELETE FROM incidentes WHERE id = ?', [id]);
    await conexion.commit();
  } catch (error) {
    await conexion.rollback();
    throw error;
  } finally {
    conexion.release();
  }
}

export interface Estadisticas {
  total_incidentes: number;
  total_activos: number;
  total_decisiones: number;
  incidentes_abiertos: number;
  por_estado: { estado: string; total: number }[];
  por_nivel_riesgo: { nivel_riesgo: string; total: number }[];
  por_sector: { sector: string; total: number }[];
  por_tipo: { tipo: string; total: number }[];
  recientes: IncidenteConRelaciones[];
}

export async function estadisticas(): Promise<Estadisticas> {
  const [porEstado] = await pool.query<RowDataPacket[]>(
    'SELECT estado, COUNT(*) AS total FROM incidentes GROUP BY estado'
  );
  const [porRiesgo] = await pool.query<RowDataPacket[]>(
    'SELECT nivel_riesgo, COUNT(*) AS total FROM incidentes GROUP BY nivel_riesgo'
  );
  const [porSector] = await pool.query<RowDataPacket[]>(
    'SELECT sector_afectado AS sector, COUNT(*) AS total FROM incidentes GROUP BY sector_afectado'
  );
  const [porTipo] = await pool.query<RowDataPacket[]>(
    'SELECT tipo, COUNT(*) AS total FROM incidentes GROUP BY tipo'
  );
  const [totIncidentes] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS total FROM incidentes');
  const [totActivos] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS total FROM activos_criticos');
  const [totDecisiones] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS total FROM decisiones');
  const [abiertos] = await pool.query<RowDataPacket[]>(
    "SELECT COUNT(*) AS total FROM incidentes WHERE estado IN ('activo', 'en_proceso')"
  );
  const [recientes] = await pool.query<RowDataPacket[]>(
    `${SELECT_INCIDENTE} ORDER BY i.created_at DESC, i.id DESC LIMIT 5`
  );
  return {
    total_incidentes: totIncidentes[0].total,
    total_activos: totActivos[0].total,
    total_decisiones: totDecisiones[0].total,
    incidentes_abiertos: abiertos[0].total,
    por_estado: porEstado as Estadisticas['por_estado'],
    por_nivel_riesgo: porRiesgo as Estadisticas['por_nivel_riesgo'],
    por_sector: porSector as Estadisticas['por_sector'],
    por_tipo: porTipo as Estadisticas['por_tipo'],
    recientes: recientes as IncidenteConRelaciones[],
  };
}

const RECOMENDACIONES: Record<TipoIncidente, Record<NivelRiesgo, string>> = {
  ransomware: {
    Bajo: 'Verificar respaldos, escanear equipos aislados y reforzar monitoreo de endpoints',
    Medio: 'Contener equipos afectados, validar integridad de respaldos y notificar al equipo de seguridad',
    Alto: 'Aislar segmentos afectados, activar respaldos y preparar comunicación a la autoridad',
    Critico: 'Aislar red inmediatamente, activar respaldo, comunicar a autoridad',
  },
  DDoS: {
    Bajo: 'Monitorear tráfico y mantener reglas de rate limiting preventivas',
    Medio: 'Activar rate limiting y coordinar con el proveedor de CDN',
    Alto: 'Activar mitigación DDoS, escalar a equipo de red',
    Critico: 'Contratar mitigación upstream inmediata, activar plan de continuidad y comunicar a la autoridad',
  },
  phishing: {
    Bajo: 'Monitorear correos reportados y reforzar awareness de usuarios',
    Medio: 'Bloquear URLs, notificar usuarios afectados',
    Alto: 'Bloquear URLs y dominios, forzar cambio de credenciales comprometidas y notificar a la autoridad',
    Critico: 'Bloquear infraestructura de phishing, revocar sesiones activas y escalar a autoridad nacional',
  },
  intrusion_SCADA: {
    Bajo: 'Auditar accesos al HMI y reforzar monitoreo de la red OT',
    Medio: 'Segmentar red OT/IT y revisar registros de accesos no autorizados',
    Alto: 'Aislar sistemas SCADA comprometidos, auditar consignas de control y escalar al equipo OT',
    Critico: 'Aislar sistema SCADA, activar protocolo de emergencia, escalar a autoridad nacional',
  },
  desinformacion: {
    Bajo: 'Monitorear fuentes, preparar comunicado',
    Medio: 'Monitorear redes, publicar comunicado oficial y coordinar con comunicaciones',
    Alto: 'Activar mesa de verificación, publicar desmentido oficial y reportar cuentas coordinadas',
    Critico: 'Escalar a autoridad nacional, activar comunicación de crisis y coordinar respuesta interinstitucional',
  },
};

export interface Recomendacion {
  incidente_id: number;
  tipo: TipoIncidente;
  nivel_riesgo: NivelRiesgo;
  puntaje: number;
  recomendacion: string;
}

export async function getRecomendacion(id: number): Promise<Recomendacion> {
  const incidente = await obtenerPorId(id);
  return {
    incidente_id: incidente.id,
    tipo: incidente.tipo,
    nivel_riesgo: incidente.nivel_riesgo,
    puntaje: incidente.probabilidad * incidente.impacto,
    recomendacion: RECOMENDACIONES[incidente.tipo][incidente.nivel_riesgo],
  };
}
