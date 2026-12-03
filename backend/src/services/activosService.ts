import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database';
import { ActivoCritico, ActivoCriticoCrear, ActivoCriticoActualizar } from '../models/ActivoCritico';
import { SECTORES } from '../models/Incidente';

function validarDatos(datos: ActivoCriticoCrear | ActivoCriticoActualizar, parcial: boolean): void {
  if (!parcial) {
    if (!datos.nombre || !datos.sector) {
      throw Object.assign(new Error('nombre y sector son obligatorios'), { name: 'ValidationError' });
    }
  }
  if (datos.nombre !== undefined && (typeof datos.nombre !== 'string' || datos.nombre.trim().length === 0 || datos.nombre.length > 100)) {
    throw Object.assign(new Error('nombre debe ser texto no vacío de máximo 100 caracteres'), { name: 'ValidationError' });
  }
  if (datos.sector !== undefined && !SECTORES.includes(datos.sector)) {
    throw Object.assign(new Error(`sector inválido. Sectores: ${SECTORES.join(', ')}`), { name: 'ValidationError' });
  }
}

export async function listar(): Promise<ActivoCritico[]> {
  const [filas] = await pool.query<RowDataPacket[]>(
    'SELECT * FROM activos_criticos ORDER BY sector, nombre'
  );
  return filas as ActivoCritico[];
}

export async function obtenerPorId(id: number): Promise<ActivoCritico> {
  const [filas] = await pool.query<RowDataPacket[]>('SELECT * FROM activos_criticos WHERE id = ?', [id]);
  if (filas.length === 0) {
    throw Object.assign(new Error('Activo crítico no encontrado'), { name: 'NotFoundError' });
  }
  return filas[0] as ActivoCritico;
}

export async function crear(datos: ActivoCriticoCrear): Promise<ActivoCritico> {
  validarDatos(datos, false);
  const [resultado] = await pool.query<ResultSetHeader>(
    'INSERT INTO activos_criticos (nombre, sector, descripcion) VALUES (?, ?, ?)',
    [datos.nombre.trim(), datos.sector, datos.descripcion ?? null]
  );
  return obtenerPorId(resultado.insertId);
}

export async function actualizar(id: number, datos: ActivoCriticoActualizar): Promise<ActivoCritico> {
  const actual = await obtenerPorId(id);
  validarDatos(datos, true);
  await pool.query(
    'UPDATE activos_criticos SET nombre = ?, sector = ?, descripcion = ? WHERE id = ?',
    [
      datos.nombre?.trim() ?? actual.nombre,
      datos.sector ?? actual.sector,
      datos.descripcion !== undefined ? datos.descripcion : actual.descripcion,
      id,
    ]
  );
  return obtenerPorId(id);
}

export async function eliminar(id: number): Promise<void> {
  await obtenerPorId(id);
  const [referencias] = await pool.query<RowDataPacket[]>(
    'SELECT COUNT(*) AS total FROM incidentes WHERE activo_id = ?',
    [id]
  );
  if (referencias[0].total > 0) {
    throw Object.assign(
      new Error('No se puede eliminar: el activo está referenciado por incidentes registrados'),
      { name: 'ConflictError' }
    );
  }
  await pool.query('DELETE FROM activos_criticos WHERE id = ?', [id]);
}
