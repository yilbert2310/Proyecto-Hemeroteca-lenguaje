# GEMINI.md — Hemeroteca de San Cristóbal (Backend API)

Guía arquitectónica y operativa obligatoria para desarrollar y extender este backend de forma rápida, segura y consistente.

## 1. Dominio del Sistema
**Sistema de Gestión y Preservación de Archivos Periodísticos de la Hemeroteca de San Cristóbal.**
Administra la catalogación hemerográfica, ubicación topográfica física (salas, estantes, contenedores y ejemplares físicos con cotas), control de conservación y préstamos en sala para lectores externos. El acervo es de **preservación física** (sin digitalización completa; solo metadatos, titulares y miniatura de portada).

## 2. Stack Tecnológico Exacto
- **Runtime:** Node.js con ES Modules (`"type": "module"` — usar siempre `import`/`export` con extensión `.js` obligatoria en rutas relativas).
- **Framework HTTP:** Express v4.
- **ORM y Base de Datos:** Prisma ORM v6 (`@prisma/client@^6`, `prisma@^6`) + `@prisma/adapter-neon@^6` + `@neondatabase/serverless` + `ws` contra **Neon PostgreSQL** vía WebSockets (puerto 443, inmune a bloqueos del puerto 5432). Incluye fallback automático a `new PrismaClient()` estándar si `DATABASE_URL` apunta a `localhost`.
- **Validación:** Zod v3 (`safeParse`).
- **Seguridad y Middleware:** `bcryptjs`, `jsonwebtoken` (JWT 8h), `helmet`, `cors`, `morgan`, `dotenv`.

## 3. Arquitectura Estricta en 4 Capas
Todo recurso REST debe respetar esta separación sin mezclar responsabilidades:

1. **`src/models/<recurso>.schema.js`** — Esquemas de validación Zod (`create*Schema`, `update*Schema`, enums).
2. **`src/services/<recurso>.service.js`** — Única capa que importa `prisma` desde `../config/prisma.js`. Ejecuta consultas con `select` explícito y aplana relaciones para mantener contratos JSON limpios.
3. **`src/controllers/<recurso>.controller.js`** — Valida `req.params`, `req.query` y `req.body` con Zod, invoca al servicio y responde códigos HTTP REST usando `handlePrismaError` (`src/utils/prismaError.utils.js`).
4. **`src/routes/<recurso>.routes.js`** — Registra endpoints con Express `Router`, aplicando `verifyToken` y `authorizeRoles(...)`, y se monta en `src/server.js`.

**Infraestructura transversal:**
- `prisma/schema.prisma`: definición de los 12 modelos y 13 `ENUM`s PostgreSQL.
- `src/config/prisma.js`: instancia singleton `prisma` (Neon WebSocket Adapter / local fallback).
- `src/middleware/auth.middleware.js`: `verifyToken` (`401`) y `authorizeRoles(...roles)` (`403`).
- `src/utils/auth.utils.js`: `hashPassword`, `comparePassword`, `generateToken`.
- `src/utils/prismaError.utils.js`: traductor unificado de errores Prisma/PostgreSQL (`P2002`/`23505`, `P2003`/`23503`, `P2025`).

## 4. Modelos de `prisma/schema.prisma` (12 Tablas) y Matriz de Roles

### Los 12 modelos exactos
1. `roles` — Catálogo de los 4 roles del personal.
2. `users` — Personal interno autenticable (`password_hash` NUNCA se expone).
3. `publications` — Catálogo de periódicos, revistas, gacetas y boletines.
4. `editions` — Ediciones catalogadas de cada publicación (con `cataloged_by`).
5. `categories` — Categorías temáticas para clasificar titulares.
6. `headlines` — Titulares e índice temático de cada edición.
7. `shelves` — Estantes físicos por sala y pasillo (climatización y niveles).
8. `containers` — Cajas, carpetas, tomos o bandejas dentro de un estante.
9. `physical_copies` — Ejemplares físicos con cota única (`call_number`), conservación y disponibilidad.
10. `readers` — Lectores externos (estudiantes, investigadores, periodistas, público general).
11. `consultation_requests` — Solicitudes/citas de consulta en sala (`ticket_code`, `origin`, `status`, `attended_by`).
12. `request_items` — Ejemplares físicos entregados y devueltos por cada solicitud de consulta.

### Matriz de permisos por rol (4 roles)
| Rol | Descripción | Alcance operativo en la API |
| --- | --- | --- |
| `master` | Superadministrador total | Acceso completo a todos los módulos, usuarios, roles y eliminaciones (`DELETE`). |
| `admin` | Administrador de la Hemeroteca | Igual que `master` en gestión operativa, usuarios, catálogos y eliminaciones (`DELETE`). |
| `cataloger` | Catalogador / Archivista | `GET /auth/profile`, `GET /shelves`, `GET /readers`, `GET /consultation-requests`; crea y edita `editions` y `physical-copies` (sin `DELETE` ni `/users`). |
| `room_attendant` | Encargado de Sala de Lectura | `GET /auth/profile`, `GET /shelves`, `GET /physical-copies`; gestiona `readers` (`POST`/`PUT`) y atiende `consultation-requests` (`GET`/`PUT`, registrando `attended_by = req.user.id`). Recibe `403` en `/users` y mutaciones de catalogación. |

**Rutas públicas (sin JWT):** `GET /api/v1/health`, `POST /api/v1/auth/login`, `GET /api/v1/publications`, `GET /api/v1/editions`, `GET /api/v1/editions/:id`, `POST /api/v1/consultation-requests`.

## 5. Reglas Obligatorias para Nuevos Ejercicios de Evaluación
1. **Planificar antes de codificar:** leer `prisma/schema.prisma` y los archivos de referencia antes de editar; confirmar nombres exactos de relaciones, enums y contratos HTTP.
2. **Selección explícita en Prisma (`select`):** usar siempre `select` explícito en todas las consultas (`findMany`, `findUnique`, `create`, `update`, `delete`). **Jamás exponer `password_hash`** en ninguna respuesta JSON ni log.
3. **Validación estricta con Zod:** validar todo `req.body` con `schema.safeParse(req.body)` devolviendo `400` con `{ message, type: 'error', errors: [...] }`. Validar IDs numéricos positivos (`Number(req.params.id)` -> `400` si `NaN` o `<= 0`).
4. **Seguridad y autorización:** proteger rutas privadas con `verifyToken` (`401`) y restringir por rol con `authorizeRoles(...)` (`403`). Tomar siempre el actor autenticado desde `req.user.id`, nunca del `req.body`.
5. **Mapeo consistente de errores de BD:** usar `handlePrismaError` en todos los controladores:
   - `P2002` / `23505` -> `409 Conflict` (dato único duplicado).
   - `P2003` / `23503` -> `400 Bad Request` en `POST`/`PUT` (FK inexistente) y `409 Conflict` en `DELETE` (registros dependientes).
   - `P2025` -> `404 Not Found` (registro no encontrado al actualizar o eliminar).
6. **Convenciones REST e idioma:** rutas en **inglés y plural** bajo `/api/v1/<recurso>` (kebab-case si son compuestas, ej. `/api/v1/request-items`). Mensajes JSON de respuesta y comentarios breves explicativos en **español**.
7. **Fechas `@db.Date` en Prisma:** convertir cadenas `YYYY-MM-DD` validadas por Zod usando `new Date(\`${fecha}T00:00:00.000Z\`)` y actualizar `updated_at: new Date()` en cada `update`.
8. **Higiene y secretos:** nunca imprimir ni versionar `.env`, credenciales de Neon ni `JWT_SECRET`. Verificar sintaxis con `node --check` y probar cada endpoint nuevo antes de dar por cerrada una tarea.

## 6. Transacciones Atómicas en Ejercicios Compuestos (`prisma.$transaction`)
Para operaciones que escriben en varias tablas (ej. entregar ejemplares en `request_items` y actualizar `physical_copies.availability_status`), encapsula toda la lógica en `await prisma.$transaction(async (tx) => { ... })` usando `tx` en cada consulta.
Antes de insertar el préstamo, lee el ejemplar con `tx.physical_copies.findUnique({ where: { id }, select: { conservation_status: true, availability_status: true } })`: si `conservation_status === 'critical'` o `availability_status !== 'available'`, lanza un error controlado con `statusCode: 409` para abortar la transacción sin dejar datos a medias.
A continuación crea el registro en `tx.request_items.create(...)` (usando `delivered_by: req.user.id`) y marca el ejemplar como `in_room` con `tx.physical_copies.update(...)`, garantizando rollback automático ante cualquier fallo.
Si la devolución actualiza `return_condition` y `returned_at`, replica el mismo patrón atómico devolviendo `availability_status` a `available` (o `in_restoration` si regresó en estado `critical`).

