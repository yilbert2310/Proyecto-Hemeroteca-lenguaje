# Hemeroteca de San Cristóbal — Backend API

**Sistema de Gestión y Preservación de Archivos Periodísticos de la Hemeroteca de San Cristóbal.**
API REST para catalogación hemerográfica, inventario topográfico físico (salas, estantes, contenedores y ejemplares con cota), control de conservación, registro de lectores y atención de solicitudes de consulta en sala.

## Stack Tecnológico
- **Runtime:** Node.js (ES Modules, `"type": "module"`)
- **Framework HTTP:** Express v4 (`helmet`, `cors`, `morgan`)
- **ORM y Base de Datos:** Prisma ORM v6 (`@prisma/client@^6`) + `@prisma/adapter-neon@^6` + `@neondatabase/serverless` + `ws` sobre **Neon PostgreSQL** (WebSockets puerto 443, con fallback automático a PostgreSQL local en `localhost`)
- **Validación:** Zod v3 (`safeParse`)
- **Seguridad y Autenticación:** `bcryptjs` + `jsonwebtoken` (JWT Bearer 8h) + RBAC por roles

## Arquitectura en 4 Capas
```text
hemeroteca-backend/
├── prisma/
│   └── schema.prisma            # 12 modelos y 13 ENUMs PostgreSQL
├── src/
│   ├── config/
│   │   └── prisma.js            # Instancia singleton Prisma (Neon WS / local)
│   ├── middleware/
│   │   └── auth.middleware.js   # verifyToken (401) y authorizeRoles (403)
│   ├── models/                  # Capa 1: Esquemas de validación Zod (*.schema.js)
│   ├── services/                # Capa 2: Consultas Prisma con select explícito (*.service.js)
│   ├── controllers/             # Capa 3: Validación HTTP y mapeo de errores (*.controller.js)
│   ├── routes/                  # Capa 4: Rutas Express /api/v1/* (*.routes.js)
│   ├── utils/                   # Bcrypt/JWT y manejador de errores Prisma/PG
│   └── server.js                # Punto de entrada y healthcheck
├── .env.example                 # Plantilla de variables de entorno
└── GEMINI.md                    # Guía técnica del proyecto
```

## Roles del Sistema (RBAC)
| Rol | Alcance operativo |
| --- | --- |
| `master` | Acceso total al sistema, gestión de usuarios, catálogos y eliminaciones (`DELETE`). |
| `admin` | Administración operativa completa, usuarios, catálogos y eliminaciones (`DELETE`). |
| `cataloger` | Catalogación y edición de ediciones (`editions`) y ejemplares físicos (`physical-copies`); lectura de catálogos y solicitudes. |
| `room_attendant` | Gestión de lectores (`readers`) y atención de solicitudes en sala (`consultation-requests`, registrando `attended_by` desde JWT); lectura topográfica. |

**Rutas públicas:** `GET /api/v1/health`, `POST /api/v1/auth/login`, `GET /api/v1/publications`, `GET /api/v1/editions`, `GET /api/v1/editions/:id` y `POST /api/v1/consultation-requests`.
**Perfil autenticado:** `GET /api/v1/auth/profile` (cualquier trabajador con JWT válido).

## Instalación Rápida
1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Configurar variables de entorno:
   ```bash
   cp .env.example .env
   ```
   Completa `DATABASE_URL`, `DIRECT_URL` y `JWT_SECRET` en `.env`.
3. Generar el cliente de Prisma:
   ```bash
   npx prisma generate
   ```
4. Iniciar el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```
   El servicio responderá en `http://localhost:3000/api/v1/health`.
