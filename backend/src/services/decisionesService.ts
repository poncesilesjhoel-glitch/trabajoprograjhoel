import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database';
import { DecisionConRelaciones, DecisionCrear } from '../models/Decision';

const SELECT_DECISION = `
  SELECT d.*, u.nombre AS usuario_nombre, i.titulo AS incidente_titulo
  FROM decisiones d
  JOIN usuarios u ON u.id = d.usuario_id
  JOIN incidentes i ON i.id = d.incidente_id`;

export async function listar(incidenteId?: number): Promise<DecisionConRelaciones[]> {
  if (incidenteId !== undefined) {
    const [filas] = await pool.query<RowDataPacket[]>(
      `${SELECT_DECISION} WHERE d.incidente_id = ? ORDER BY d.created_at DESC, d.id DESC`,
      [incidenteId]
    );
    return filas as DecisionConRelaciones[];
  }
  const [filas] = await pool.query<RowDataPacket[]>(
    `${SELECT_DECISION} ORDER BY d.created_at DESC, d.id DESC`
  );
  return filas as DecisionConRelaciones[];
}

export async function obtenerPorId(id: number): Promise<DecisionConRelaciones> {
  const [filas] = await pool.query<RowDataPacket[]>(`${SELECT_DECISION} WHERE d.id = ?`, [id]);
  if (filas.length === 0) {
    throw Object.assign(new Error('Decisión no encontrada'), { name: 'NotFoundError' });
  }
  return filas[0] as DecisionConRelaciones;
}

export async function crear(datos: DecisionCrear, usuarioId: number): Promise<DecisionConRelaciones> {
  const { incidente_id, decision_texto, justificacion, accion_tomada } = datos;
  if (!incidente_id || !decision_texto?.trim() || !justificacion?.trim() || !accion_tomada?.trim()) {
    throw Object.assign(
      new Error('incidente_id, decision_texto, justificacion y accion_tomada son obligatorios'),
      { name: 'ValidationError' }
    );
  }
  if (accion_tomada.length > 200) {
    throw Object.assign(new Error('accion_tomada admite máximo 200 caracteres'), { name: 'ValidationError' });
  }
  const [incidentes] = await pool.query<RowDataPacket[]>('SELECT id FROM incidentes WHERE id = ?', [incidente_id]);
  if (incidentes.length === 0) {
    throw Object.assign(new Error('El incidente indicado no existe'), { name: 'NotFoundError' });
  }
  const [resultado] = await pool.query<ResultSetHeader>(
    `INSERT INTO decisiones (incidente_id, usuario_id, decision_texto, justificacion, accion_tomada)
     VALUES (?, ?, ?, ?, ?)`,
    [incidente_id, usuarioId, decision_texto.trim(), justificacion.trim(), accion_tomada.trim()]
  );
  return obtenerPorId(resultado.insertId);
}
