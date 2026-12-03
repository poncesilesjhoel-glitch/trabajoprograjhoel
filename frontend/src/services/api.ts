import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('satd_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('satd_token');
      localStorage.removeItem('satd_usuario');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export type NombreRol = 'admin' | 'analista' | 'operador';
export type Sector = 'energia' | 'banca' | 'telecomunicaciones' | 'hidrocarburos' | 'salud';
export type TipoIncidente = 'ransomware' | 'DDoS' | 'phishing' | 'intrusion_SCADA' | 'desinformacion';
export type NivelRiesgo = 'Bajo' | 'Medio' | 'Alto' | 'Critico';
export type EstadoIncidente = 'activo' | 'en_proceso' | 'resuelto' | 'cerrado';

export const SECTORES: Sector[] = ['energia', 'banca', 'telecomunicaciones', 'hidrocarburos', 'salud'];
export const TIPOS_INCIDENTE: TipoIncidente[] = ['ransomware', 'DDoS', 'phishing', 'intrusion_SCADA', 'desinformacion'];
export const ESTADOS_INCIDENTE: EstadoIncidente[] = ['activo', 'en_proceso', 'resuelto', 'cerrado'];
export const NIVELES_RIESGO: NivelRiesgo[] = ['Bajo', 'Medio', 'Alto', 'Critico'];

export interface Usuario {
  id: number;
  nombre: string;
  email: string;
  rol_id: number;
  rol: NombreRol;
  activo: boolean;
  created_at: string;
}

export interface ActivoCritico {
  id: number;
  nombre: string;
  sector: Sector;
  descripcion: string | null;
  created_at: string;
}

export interface Incidente {
  id: number;
  titulo: string;
  tipo: TipoIncidente;
  descripcion: string | null;
  probabilidad: number;
  impacto: number;
  nivel_riesgo: NivelRiesgo;
  estado: EstadoIncidente;
  sector_afectado: Sector;
  activo_id: number | null;
  usuario_id: number | null;
  activo_nombre: string | null;
  usuario_nombre: string | null;
  created_at: string;
  updated_at: string;
}

export interface Decision {
  id: number;
  incidente_id: number;
  usuario_id: number;
  decision_texto: string;
  justificacion: string;
  accion_tomada: string;
  usuario_nombre: string;
  incidente_titulo: string;
  created_at: string;
}

export interface EntradaBitacora {
  id: number;
  usuario_id: number;
  accion: string;
  detalle: string | null;
  usuario_nombre: string;
  usuario_email: string;
  created_at: string;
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
  recientes: Incidente[];
}

export interface IncidenteCrear {
  titulo: string;
  tipo: TipoIncidente;
  descripcion?: string;
  probabilidad: number;
  impacto: number;
  estado?: EstadoIncidente;
  sector_afectado: Sector;
  activo_id?: number | null;
}

export function calcularNivelRiesgo(probabilidad: number, impacto: number): NivelRiesgo {
  const puntaje = probabilidad * impacto;
  if (puntaje <= 4) return 'Bajo';
  if (puntaje <= 9) return 'Medio';
  if (puntaje <= 16) return 'Alto';
  return 'Critico';
}

export const ACCIONES_TOMADAS = [
  'aislar_red',
  'activar_respaldo',
  'comunicar_poblacion',
  'escalar_autoridad',
  'mitigar_ddos',
  'bloquear_urls',
  'monitorear',
] as const;
export type AccionTomada = (typeof ACCIONES_TOMADAS)[number];

export const etiquetasAccion: Record<AccionTomada, string> = {
  aislar_red: 'Aislar red',
  activar_respaldo: 'Activar respaldo',
  comunicar_poblacion: 'Comunicar a la población',
  escalar_autoridad: 'Escalar a autoridad',
  mitigar_ddos: 'Mitigar DDoS',
  bloquear_urls: 'Bloquear URLs',
  monitorear: 'Monitorear',
};

export interface Recomendacion {
  incidente_id: number;
  tipo: TipoIncidente;
  nivel_riesgo: NivelRiesgo;
  puntaje: number;
  recomendacion: string;
}

export function mensajeError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.mensaje || error.message || 'Error de comunicación con el servidor';
  }
  return 'Error inesperado';
}

export const etiquetasSector: Record<Sector, string> = {
  energia: 'Energía',
  banca: 'Banca',
  telecomunicaciones: 'Telecomunicaciones',
  hidrocarburos: 'Hidrocarburos',
  salud: 'Salud',
};

export const etiquetasTipo: Record<TipoIncidente, string> = {
  ransomware: 'Ransomware',
  DDoS: 'DDoS',
  phishing: 'Phishing',
  intrusion_SCADA: 'Intrusión SCADA',
  desinformacion: 'Desinformación',
};

export const etiquetasEstado: Record<EstadoIncidente, string> = {
  activo: 'Activo',
  en_proceso: 'En proceso',
  resuelto: 'Resuelto',
  cerrado: 'Cerrado',
};
