import { RowDataPacket } from 'mysql2';
import { pool } from '../config/database';
import { BitacoraConUsuario } from '../models/Bitacora';

export async function registrar(usuarioId: number, accion: string, detalle?: string): Promise<void> {
  try {
    await pool.query(
      'INSERT INTO bitacora (usuario_id, accion, detalle) VALUES (?, ?, ?)',
      [usuarioId, accion, detalle ?? null]
    );
  } catch (error) {
    // La bitácora no debe interrumpir la operación principal
    console.error('Error al registrar en bitácora:', error);
  }
}

export interface FiltrosBitacora {
  usuario_id?: number;
  accion?: string;
  limite?: number;
}

export async function listar(filtros: FiltrosBitacora): Promise<BitacoraConUsuario[]> {
  const condiciones: string[] = [];
  const parametros: unknown[] = [];
  if (filtros.usuario_id) {
    condiciones.push('b.usuario_id = ?');
    parametros.push(filtros.usuario_id);
  }
  if (filtros.accion) {
    condiciones.push('b.accion LIKE ?');
    parametros.push(`%${filtros.accion}%`);
  }
  const where = condiciones.length > 0 ? ` WHERE ${condiciones.join(' AND ')}` : '';
  const limite = Math.min(Math.max(Number(filtros.limite) || 100, 1), 500);
  const [filas] = await pool.query<RowDataPacket[]>(
    `SELECT b.*, u.nombre AS usuario_nombre, u.email AS usuario_email
     FROM bitacora b JOIN usuarios u ON u.id = b.usuario_id${where}
     ORDER BY b.created_at DESC, b.id DESC
     LIMIT ?`,
    [...parametros, limite]
  );
  return filas as BitacoraConUsuario[];
}
