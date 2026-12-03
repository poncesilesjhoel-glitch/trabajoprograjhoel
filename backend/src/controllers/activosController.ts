import { Request, Response, NextFunction } from 'express';
import * as activosService from '../services/activosService';
import * as bitacoraService from '../services/bitacoraService';

export async function listar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const activos = await activosService.listar();
    res.json(activos);
  } catch (error) {
    next(error);
  }
}

export async function obtenerPorId(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const activo = await activosService.obtenerPorId(Number(req.params.id));
    res.json(activo);
  } catch (error) {
    next(error);
  }
}

export async function crear(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const activo = await activosService.crear(req.body);
    await bitacoraService.registrar(
      req.usuario!.id,
      'Creación de activo crítico',
      `Activo #${activo.id} "${activo.nombre}" (${activo.sector})`
    );
    res.status(201).json(activo);
  } catch (error) {
    next(error);
  }
}

export async function actualizar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const activo = await activosService.actualizar(Number(req.params.id), req.body);
    await bitacoraService.registrar(
      req.usuario!.id,
      'Actualización de activo crítico',
      `Activo #${activo.id} "${activo.nombre}" actualizado`
    );
    res.json(activo);
  } catch (error) {
    next(error);
  }
}

export async function eliminar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = Number(req.params.id);
    const activo = await activosService.obtenerPorId(id);
    await activosService.eliminar(id);
    await bitacoraService.registrar(
      req.usuario!.id,
      'Eliminación de activo crítico',
      `Activo #${id} "${activo.nombre}" eliminado`
    );
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
