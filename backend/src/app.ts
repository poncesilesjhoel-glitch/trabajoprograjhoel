import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { verificarConexion } from './config/database';
import authRoutes from './routes/authRoutes';
import incidentesRoutes from './routes/incidentesRoutes';
import activosRoutes from './routes/activosRoutes';
import decisionesRoutes from './routes/decisionesRoutes';
import bitacoraRoutes from './routes/bitacoraRoutes';
import dashboardRoutes from './routes/dashboardRoutes';

dotenv.config();

const app = express();
const PUERTO = Number(process.env.PORT || 3001);

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ estado: 'ok', servicio: 'SATD API', fecha: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/incidentes', incidentesRoutes);
app.use('/api/activos', activosRoutes);
app.use('/api/decisiones', decisionesRoutes);
app.use('/api/bitacora', bitacoraRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

const ESTADOS_ERROR: Record<string, number> = {
  ValidationError: 400,
  UnauthorizedError: 401,
  ForbiddenError: 403,
  NotFoundError: 404,
  ConflictError: 409,
};

app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  const estado = ESTADOS_ERROR[error.name] || 500;
  if (estado === 500) {
    console.error('Error no controlado:', error);
  }
  res.status(estado).json({
    mensaje: estado === 500 ? 'Error interno del servidor' : error.message,
  });
});

async function iniciar(): Promise<void> {
  try {
    await verificarConexion();
    console.log('Conexión a MySQL establecida');
  } catch (error) {
    console.error('No se pudo conectar a MySQL. Verifica .env y que el servidor esté activo.', error);
  }
  app.listen(PUERTO, '0.0.0.0', () => {
    console.log(`SATD API escuchando en http://0.0.0.0:${PUERTO}`);
  });
}

iniciar();

export default app;
