export interface Bitacora {
  id: number;
  usuario_id: number;
  accion: string;
  detalle: string | null;
  created_at: Date;
}

export interface BitacoraConUsuario extends Bitacora {
  usuario_nombre: string;
  usuario_email: string;
}
