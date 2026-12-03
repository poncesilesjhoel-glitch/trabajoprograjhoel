export type NombreRol = 'admin' | 'analista' | 'operador';

export const NOMBRES_ROL: NombreRol[] = ['admin', 'analista', 'operador'];

export interface Rol {
  id: number;
  nombre: NombreRol;
}
