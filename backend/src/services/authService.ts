import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database';
import { UsuarioPublico, UsuarioCrear, SesionUsuario } from '../models/Usuario';
import { NOMBRES_ROL } from '../models/Rol';

interface UsuarioFila extends RowDataPacket {
  id: number;
  nombre: string;
  email: string;
  password: string;
  rol_id: number;
  rol: string;
  activo: number;
  created_at: Date;
}

function aUsuarioPublico(fila: UsuarioFila): UsuarioPublico {
  return {
    id: fila.id,
    nombre: fila.nombre,
    email: fila.email,
    rol_id: fila.rol_id,
    rol: fila.rol as UsuarioPublico['rol'],
    activo: Boolean(fila.activo),
    created_at: fila.created_at,
  };
}

export async function login(
  email: string,
  password: string
): Promise<{ token: string; usuario: UsuarioPublico }> {
  if (!email || !password) {
    throw Object.assign(new Error('Email y contraseña son obligatorios'), { name: 'ValidationError' });
  }
  const [filas] = await pool.query<UsuarioFila[]>(
    `SELECT u.id, u.nombre, u.email, u.password, u.rol_id, r.nombre AS rol, u.activo, u.created_at
     FROM usuarios u JOIN roles r ON r.id = u.rol_id
     WHERE u.email = ?`,
    [email]
  );
  const usuario = filas[0];
  if (!usuario || !usuario.activo) {
    throw Object.assign(new Error('Credenciales inválidas'), { name: 'UnauthorizedError' });
  }
  const coincide = await bcrypt.compare(password, usuario.password);
  if (!coincide) {
    throw Object.assign(new Error('Credenciales inválidas'), { name: 'UnauthorizedError' });
  }
  const sesion: SesionUsuario = { id: usuario.id, email: usuario.email, rol: usuario.rol as SesionUsuario['rol'] };
  const token = jwt.sign(sesion, process.env.JWT_SECRET || '', {
    expiresIn: (process.env.JWT_EXPIRES_IN || '8h') as jwt.SignOptions['expiresIn'],
  });
  return { token, usuario: aUsuarioPublico(usuario) };
}

export async function obtenerPerfil(id: number): Promise<UsuarioPublico> {
  const [filas] = await pool.query<UsuarioFila[]>(
    `SELECT u.id, u.nombre, u.email, u.password, u.rol_id, r.nombre AS rol, u.activo, u.created_at
     FROM usuarios u JOIN roles r ON r.id = u.rol_id
     WHERE u.id = ?`,
    [id]
  );
  if (!filas[0]) {
    throw Object.assign(new Error('Usuario no encontrado'), { name: 'NotFoundError' });
  }
  return aUsuarioPublico(filas[0]);
}

export async function registrarUsuario(datos: UsuarioCrear): Promise<UsuarioPublico> {
  const { nombre, email, password, rol } = datos;
  if (!nombre || !email || !password || !rol) {
    throw Object.assign(new Error('nombre, email, password y rol son obligatorios'), { name: 'ValidationError' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw Object.assign(new Error('Email con formato inválido'), { name: 'ValidationError' });
  }
  if (password.length < 8) {
    throw Object.assign(new Error('La contraseña debe tener al menos 8 caracteres'), { name: 'ValidationError' });
  }
  if (!NOMBRES_ROL.includes(rol)) {
    throw Object.assign(new Error(`Rol inválido. Roles permitidos: ${NOMBRES_ROL.join(', ')}`), { name: 'ValidationError' });
  }
  const [existentes] = await pool.query<RowDataPacket[]>('SELECT id FROM usuarios WHERE email = ?', [email]);
  if (existentes.length > 0) {
    throw Object.assign(new Error('Ya existe un usuario con ese email'), { name: 'ConflictError' });
  }
  const hash = await bcrypt.hash(password, 10);
  const [roles] = await pool.query<RowDataPacket[]>('SELECT id FROM roles WHERE nombre = ?', [rol]);
  const [resultado] = await pool.query<ResultSetHeader>(
    'INSERT INTO usuarios (nombre, email, password, rol_id) VALUES (?, ?, ?, ?)',
    [nombre, email, hash, roles[0].id]
  );
  return obtenerPerfil(resultado.insertId);
}

export async function listarUsuarios(): Promise<UsuarioPublico[]> {
  const [filas] = await pool.query<UsuarioFila[]>(
    `SELECT u.id, u.nombre, u.email, u.password, u.rol_id, r.nombre AS rol, u.activo, u.created_at
     FROM usuarios u JOIN roles r ON r.id = u.rol_id
     ORDER BY u.id`
  );
  return filas.map(aUsuarioPublico);
}
