export const TIPOS_INCIDENTE = [
  'ransomware',
  'DDoS',
  'phishing',
  'intrusion_SCADA',
  'desinformacion',
] as const;
export type TipoIncidente = (typeof TIPOS_INCIDENTE)[number];

export const SECTORES = [
  'energia',
  'banca',
  'telecomunicaciones',
  'hidrocarburos',
  'salud',
] as const;
export type Sector = (typeof SECTORES)[number];

export const NIVELES_RIESGO = ['Bajo', 'Medio', 'Alto', 'Critico'] as const;
export type NivelRiesgo = (typeof NIVELES_RIESGO)[number];

export const ESTADOS_INCIDENTE = ['activo', 'en_proceso', 'resuelto', 'cerrado'] as const;
export type EstadoIncidente = (typeof ESTADOS_INCIDENTE)[number];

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
  created_at: Date;
  updated_at: Date;
}

export interface IncidenteConRelaciones extends Incidente {
  activo_nombre: string | null;
  usuario_nombre: string | null;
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

export type IncidenteActualizar = Partial<IncidenteCrear>;

export function puntajeRiesgo(probabilidad: number, impacto: number): number {
  return probabilidad * impacto;
}

// Matriz 5x5: 1-4 Bajo, 5-9 Medio, 10-16 Alto, 17-25 Critico
export function calcularNivelRiesgo(probabilidad: number, impacto: number): NivelRiesgo {
  const puntaje = puntajeRiesgo(probabilidad, impacto);
  if (puntaje <= 4) return 'Bajo';
  if (puntaje <= 9) return 'Medio';
  if (puntaje <= 16) return 'Alto';
  return 'Critico';
}
