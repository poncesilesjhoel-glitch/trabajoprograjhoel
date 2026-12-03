import { NombreRol } from './Rol';

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  password: string;
  rol_id: number;
  activo: boolean;
  created_at: Date;
}

export interface UsuarioPublico {
  id: number;
  nombre: string;
  email: string;
  rol_id: number;
  rol: NombreRol;
  activo: boolean;
  created_at: Date;
}

export interface UsuarioCrear {
  nombre: string;
  email: string;
  password: string;
  rol: NombreRol;
}

export interface SesionUsuario {
  id: number;
  email: string;
  rol: NombreRol;
}
