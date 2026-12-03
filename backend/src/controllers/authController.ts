import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/authService';
import * as bitacoraService from '../services/bitacoraService';

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;
    const resultado = await authService.login(email, password);
    await bitacoraService.registrar(resultado.usuario.id, 'Inicio de sesión', `Usuario ${email} autenticado`);
    res.json(resultado);
  } catch (error) {
    next(error);
  }
}

export async function perfil(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const usuario = await authService.obtenerPerfil(req.usuario!.id);
    res.json(usuario);
  } catch (error) {
    next(error);
  }
}

export async function registrar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const usuario = await authService.registrarUsuario(req.body);
    await bitacoraService.registrar(
      req.usuario!.id,
      'Registro de usuario',
      `Usuario ${usuario.email} creado con rol ${usuario.rol}`
    );
    res.status(201).json(usuario);
  } catch (error) {
    next(error);
  }
}

export async function listarUsuarios(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const usuarios = await authService.listarUsuarios();
    res.json(usuarios);
  } catch (error) {
    next(error);
  }
}
