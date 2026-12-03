export interface Decision {
  id: number;
  incidente_id: number;
  usuario_id: number;
  decision_texto: string;
  justificacion: string;
  accion_tomada: string;
  created_at: Date;
}

export interface DecisionConRelaciones extends Decision {
  usuario_nombre: string;
  incidente_titulo: string;
}

export interface DecisionCrear {
  incidente_id: number;
  decision_texto: string;
  justificacion: string;
  accion_tomada: string;
}
