import { Request, Response, NextFunction } from 'express';
import * as incidentesService from '../services/incidentesService';
import * as bitacoraService from '../services/bitacoraService';

export async function listar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { estado, sector, nivel_riesgo, tipo, busqueda } = req.query;
    const incidentes = await incidentesService.listar({
      estado: estado as string | undefined,
      sector: sector as string | undefined,
      nivel_riesgo: nivel_riesgo as string | undefined,
      tipo: tipo as string | undefined,
      busqueda: busqueda as string | undefined,
    });
    res.json(incidentes);
  } catch (error) {
    next(error);
  }
}

export async function obtenerPorId(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const incidente = await incidentesService.obtenerPorId(Number(req.params.id));
    res.json(incidente);
  } catch (error) {
    next(error);
  }
}

export async function crear(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const incidente = await incidentesService.crear(req.body, req.usuario!.id);
    await bitacoraService.registrar(
      req.usuario!.id,
      'Creación de incidente',
      `Incidente #${incidente.id} "${incidente.titulo}" (riesgo ${incidente.nivel_riesgo})`
    );
    res.status(201).json(incidente);
  } catch (error) {
    next(error);
  }
}

export async function actualizar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const incidente = await incidentesService.actualizar(Number(req.params.id), req.body);
    await bitacoraService.registrar(
      req.usuario!.id,
      'Actualización de incidente',
      `Incidente #${incidente.id} "${incidente.titulo}" actualizado`
    );
    res.json(incidente);
  } catch (error) {
    next(error);
  }
}

export async function cambiarEstado(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const incidente = await incidentesService.cambiarEstado(Number(req.params.id), req.body.estado);
    await bitacoraService.registrar(
      req.usuario!.id,
      'Cambio de estado de incidente',
      `Incidente #${incidente.id} pasó a estado "${incidente.estado}"`
    );
    res.json(incidente);
  } catch (error) {
    next(error);
  }
}

export async function eliminar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = Number(req.params.id);
    const incidente = await incidentesService.obtenerPorId(id);
    await incidentesService.eliminar(id);
    await bitacoraService.registrar(
      req.usuario!.id,
      'Eliminación de incidente',
      `Incidente #${id} "${incidente.titulo}" eliminado junto con sus decisiones`
    );
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function estadisticas(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const datos = await incidentesService.estadisticas();
    res.json(datos);
  } catch (error) {
    next(error);
  }
}

export async function recomendacion(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const datos = await incidentesService.getRecomendacion(Number(req.params.id));
    res.json(datos);
  } catch (error) {
    next(error);
  }
}
