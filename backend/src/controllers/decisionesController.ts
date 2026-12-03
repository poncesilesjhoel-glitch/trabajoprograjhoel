import { Request, Response, NextFunction } from 'express';
import * as decisionesService from '../services/decisionesService';
import * as bitacoraService from '../services/bitacoraService';

export async function listar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const incidenteId = req.query.incidente_id ? Number(req.query.incidente_id) : undefined;
    const decisiones = await decisionesService.listar(incidenteId);
    res.json(decisiones);
  } catch (error) {
    next(error);
  }
}

export async function listarPorIncidente(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const decisiones = await decisionesService.listar(Number(req.params.incidenteId));
    res.json(decisiones);
  } catch (error) {
    next(error);
  }
}

export async function crear(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const decision = await decisionesService.crear(req.body, req.usuario!.id);
    await bitacoraService.registrar(
      req.usuario!.id,
      'Registro de decisión',
      `Decisión #${decision.id} sobre incidente #${decision.incidente_id}: "${decision.accion_tomada}"`
    );
    res.status(201).json(decision);
  } catch (error) {
    next(error);
  }
}
