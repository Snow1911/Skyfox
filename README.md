# AXUS — proyecto reestructurado

Este proyecto reemplaza el `index.html` monolítico original por una
aplicación con **backend real** (Node/Express + base de datos) y
**frontend modular** (Vite + módulos JS por responsabilidad).

```
axus/
├── server/     API en Express. Auth con JWT, base de datos, subida de archivos.
└── client/     Sitio (Vite + JS vanilla modular + CSS separado por sección).
```

## Por qué esta arquitectura (y qué cambió respecto a la versión anterior)

La versión anterior guardaba todo en `localStorage` y protegía el panel de
administración con una contraseña escrita en texto plano dentro del propio
HTML — cualquier visitante podía verla con "Ver código fuente". Aquí:

- El admin se autentica contra un hash (`bcrypt`) guardado en la base de
  datos, y recibe un token JWT con 8h de validez.
- Los productos, categorías, reseñas, cupón y pedidos viven en una base de
  datos real, no en el navegador de cada visitante.
- Los pedidos se recalculan en el servidor a partir de los precios
  guardados en la base de datos — el cliente nunca decide el total.
- La "prueba social" (notificación de compras recientes) usa pedidos
  reales y anonimizados, no nombres/ciudades inventados al azar.

## Una decisión que debes conocer: SQLite con `node:sqlite`, no Prisma

Construí la capa de datos primero con Prisma (la opción más estándar), pero
en el entorno donde armé este proyecto no había acceso de red a
`binaries.prisma.sh` (el motor de Prisma se descarga de ahí), así que no
pude *probar* que funcionara de verdad. En vez de entregarte código sin
verificar, usé el driver SQLite integrado en Node 22+ (`node:sqlite`), sin
dependencias externas, y sí probé todo el flujo real (ver
`server/src/db/`).

**Trade-off que debes evaluar tú:**
- Con `node:sqlite`: cero fricción de instalación, SQL explícito y
  transparente, pero sin migraciones versionadas (`server/src/db/schema.sql`
  se aplica completo cada vez que arranca el servidor, con
  `CREATE TABLE IF NOT EXISTS`).
- Con Prisma/Drizzle: migraciones versionadas, cambio fácil a Postgres el
  día que necesites más de un servidor, pero una pieza más de
  infraestructura y, en tu máquina con internet normal, sin este problema.

Si el proyecto crece (más admins, más tráfico, necesitas Postgres), ese es
el momento natural de migrar a Prisma. La forma de hacerlo: instalar
Prisma, convertir `schema.sql` en un `schema.prisma` equivalente (ya hay uno
de referencia en el historial de este proyecto), y reemplazar los archivos
en `server/src/db/*.repo.js` por las llamadas equivalentes de
`@prisma/client`. Los controladores no cambian, porque no conocen los
detalles de la base de datos — esa es, justamente, la ventaja de tener una
capa de repositorios separada.

## Requisitos

- Node.js **22.5 o superior** (usa `node:sqlite`, que es más reciente).
- npm.

## Cómo correrlo

### 1. Backend

```bash
cd server
cp .env.example .env
# Edita .env: pon un JWT_SECRET propio y una ADMIN_PASSWORD que no sea la de ejemplo.
npm install
npm run seed     # crea el usuario admin y datos de ejemplo
npm run dev       # http://localhost:4000
```

### 2. Frontend

```bash
cd client
cp .env.example .env    # solo si tu API no corre en localhost:4000
npm install
npm run dev              # http://localhost:5173
```

Copia tus logos reales en `client/public/` — ver
`client/public/ASSETS_REQUIRED.md` para la lista exacta de archivos.

### 3. Producción

```bash
cd client && npm run build   # genera client/dist, listo para servir estático
cd server && npm start        # sirve la API (usa un proceso separado, ej. PM2, systemd)
```

En producción, sirve `client/dist` desde un servidor estático o un CDN, y
la API desde `server` detrás de un proxy inverso (Nginx/Caddy) con HTTPS.
Asegúrate de cambiar `JWT_SECRET` y `ADMIN_PASSWORD` en el `.env` de
producción — nunca reutilices los de desarrollo.

## Estructura del backend

```
server/src/
├── app.js                  # arma la app Express (middlewares, rutas)
├── server.js                # arranca el servidor HTTP
├── config/env.js            # carga y valida variables de entorno
├── db/
│   ├── connection.js         # abre SQLite y aplica schema.sql al arrancar
│   ├── schema.sql            # DDL completo de la base de datos
│   ├── seed.js               # datos de ejemplo (correr con `npm run seed`)
│   └── *.repo.js             # una función por consulta, por recurso
├── controllers/              # lógica de cada endpoint, un archivo por recurso
├── routes/                   # mapea URLs -> controladores, aplica middlewares
├── middleware/
│   ├── auth.middleware.js    # valida el JWT en rutas de admin
│   └── error.middleware.js   # formato de errores centralizado
└── lib/upload.js             # configuración de multer (imágenes/videos)
```

## Estructura del frontend

```
client/src/
├── main.js                   # arranca la app: importa CSS, inicializa módulos, pide datos a la API
├── css/                      # una hoja por sección (base, hero, catálogo, carrito, modal, admin...)
└── js/
    ├── api.js                 # cliente HTTP (fetch) hacia el backend
    ├── state.js                # estado en memoria + refresco desde la API
    ├── actions.js               # delegación de eventos por [data-action] (sin onclick inline)
    ├── nav.js, heroBg.js, heroVideo.js, reveal.js, coupon.js, reels.js
    ├── catalog.js, productModal.js, cart.js, checkout.js, reviews.js, faq.js
    ├── socialProof.js, newsletter.js
    └── admin/                  # panel de administración, un archivo por recurso
        ├── auth.js, products.js, categories.js, coupon.js, reviews.js, siteConfig.js, orders.js
        └── index.js             # tabs + orquestación
```

## Qué NO alcanzó a hacer esta primera versión (para tu radar)

- **Rate limiting** en el login de admin y en el checkout — hoy nada
  impide intentos de fuerza bruta contra la contraseña o pedidos masivos
  automatizados. Para producción real, agrega algo como `express-rate-limit`.
- **Newsletter**: el formulario solo muestra una confirmación visual, no
  guarda el correo en ningún lado. Si lo quieres funcional, es una tabla
  `Subscriber` + un endpoint más, siguiendo el mismo patrón que ya usan
  categorías o reseñas.
- **Tests automatizados**: no hay ninguno. Dado que ya tienes una capa de
  repositorios separada de los controladores, escribir tests unitarios de
  los repos (con una base de datos SQLite en memoria) es el punto de
  entrada más barato si decides agregarlos.
