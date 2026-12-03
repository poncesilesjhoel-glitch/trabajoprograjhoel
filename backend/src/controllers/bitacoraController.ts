import { Request, Response, NextFunction } from 'express';
import * as bitacoraService from '../services/bitacoraService';

export async function listar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { usuario_id, accion, limite } = req.query;
    const entradas = await bitacoraService.listar({
      usuario_id: usuario_id ? Number(usuario_id) : undefined,
      accion: accion as string | undefined,
      limite: limite ? Number(limite) : undefined,
    });
    res.json(entradas);
  } catch (error) {
    next(error);
  }
}
