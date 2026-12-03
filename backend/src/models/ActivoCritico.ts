import { Sector } from './Incidente';

export interface ActivoCritico {
  id: number;
  nombre: string;
  sector: Sector;
  descripcion: string | null;
  created_at: Date;
}

export interface ActivoCriticoCrear {
  nombre: string;
  sector: Sector;
  descripcion?: string;
}

export type ActivoCriticoActualizar = Partial<ActivoCriticoCrear>;
