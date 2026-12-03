# SATD — Sistema de Apoyo a la Toma de Decisiones para Ciberseguridad en Sectores Críticos

Aplicación web full-stack para registrar, evaluar y gestionar incidentes de ciberseguridad
sobre activos críticos de sectores estratégicos (energía, banca, telecomunicaciones,
hidrocarburos, salud), priorizarlos mediante una matriz de riesgo y apoyar la toma de
decisiones con trazabilidad en bitácora.

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + TypeScript + Vite, React Router, Axios, Recharts, Lucide |
| Backend | Node.js + Express + TypeScript, JWT, bcryptjs |
| Base de datos | MySQL / MariaDB (mysql2) |

## Estructura del repositorio

```
satd-sistema/
├── backend/            # API REST (Express + TypeScript)
│   ├── src/
│   │   ├── config/     # Conexión a la base de datos
│   │   ├── controllers/
│   │   ├── middleware/ # Autenticación JWT y roles
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── app.ts
│   ├── .env.example    # Plantilla de variables de entorno
│   └── package.json
├── frontend/           # SPA (React + Vite)
│   ├── src/
│   │   ├── components/ # Login, Dashboard, Incidentes, Matriz, Decisiones, Bitácora
│   │   ├── context/    # AuthContext (sesión JWT)
│   │   └── services/   # Cliente API (Axios)
│   └── package.json
└── database/
    ├── schema.sql      # Esquema de la base de datos satd_db
    └── seed.sql        # Datos de ejemplo y usuarios de prueba
```

## Funcionalidades

- **Autenticación** con JWT y roles: `admin`, `analista`, `operador`.
- **Dashboard** con métricas e indicadores de incidentes (Recharts).
- **Gestión de incidentes**: alta, edición, filtros por tipo, estado, sector y nivel de riesgo.
- **Matriz de riesgo 5×5** (probabilidad × impacto):
  - 1–4 Bajo · 5–9 Medio · 10–16 Alto · 17–25 Crítico
- **Panel de decisiones** asociadas a incidentes.
- **Bitácora** de auditoría de acciones (acceso restringido a `admin`).
- **Activos críticos** por sector.

## Puesta en marcha

### 1. Base de datos

Con un servidor MySQL/MariaDB activo:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

Crea el usuario de la aplicación y otórgale permisos sobre `satd_db`
(debe coincidir con `DB_USER` / `DB_PASSWORD` del `.env` del backend).

### 2. Backend

```bash
cd backend
cp .env.example .env   # editar credenciales y JWT_SECRET
npm install
npm run dev            # desarrollo (tsx watch) → http://localhost:3001
# o bien:
npm run build && npm start
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev            # → http://localhost:5173
```

### Usuarios de prueba (seed)

| Email | Contraseña | Rol |
|---|---|---|
| `admin@satd.local` | `Admin123!` | admin |
| `analista@satd.local` | `Analista123!` | analista |
| `operador@satd.local` | `Operador123!` | operador |

## API principal

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/health` | Estado del servicio |
| POST | `/api/auth/login` | Inicio de sesión (devuelve JWT) |
| GET | `/api/dashboard` | Métricas generales |
| GET/POST/PUT | `/api/incidentes` | Gestión de incidentes |
| GET | `/api/activos` | Activos críticos |
| GET/POST | `/api/decisiones` | Decisiones sobre incidentes |
| GET | `/api/bitacora` | Auditoría (solo admin) |

Todas las rutas excepto `health` y `login` requieren cabecera
`Authorization: Bearer <token>`.

## Scripts útiles

- `backend`: `npm run dev`, `npm run build`, `npm start`, `npm run typecheck`
- `frontend`: `npm run dev`, `npm run build`, `npm run preview`, `npm run typecheck`

> Nota: el archivo `backend/.env` real no se versiona (está en `.gitignore`);
> usa `.env.example` como plantilla.
