import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { SesionUsuario } from '../models/Usuario';
import { NombreRol } from '../models/Rol';

declare global {
  namespace Express {
    interface Request {
      usuario?: SesionUsuario;
    }
  }
}

export function autenticar(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ mensaje: 'Token no proporcionado' });
    return;
  }
  try {
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET || '') as SesionUsuario;
    req.usuario = { id: payload.id, email: payload.email, rol: payload.rol };
    next();
  } catch {
    res.status(401).json({ mensaje: 'Token inválido o expirado' });
  }
}

export function autorizar(...roles: NombreRol[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.usuario) {
      res.status(401).json({ mensaje: 'No autenticado' });
      return;
    }
    if (!roles.includes(req.usuario.rol)) {
      res.status(403).json({ mensaje: 'No tiene permisos para realizar esta acción' });
      return;
    }
    next();
  };
}
