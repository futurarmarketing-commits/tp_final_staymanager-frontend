# StayManager — Frontend

Interfaz web de **StayManager**, una aplicación para gestionar alojamientos y reservas. Es el frontend del trabajo integrador final de la materia Full-Stack y consume la API del repositorio `tp_final_staymanager-backend`.

- **Web desplegada:** https://staymanager-gc2j.onrender.com
- **API:** https://staymanager-api.onrender.com/api
- **Repositorio del backend:** https://github.com/futurarmarketing-commits/tp_final_staymanager-backend

## Tecnologías

- React 19 + Vite
- React Router
- `fetch` para consumir la API
- CSS propio, sin librerías de componentes

## Funcionalidades

- Registro con validación de formulario y aviso para revisar el email.
- Verificación de cuenta desde el enlace recibido por email (`/verify/:token`).
- Login y cierre de sesión. La sesión se mantiene al recargar la página.
- Rutas protegidas: sin sesión, redirigen al login y, después de ingresar, vuelven a la página que se quería ver.
- Si el token expira, la sesión se cierra automáticamente.
- **Propiedades:** listado con buscador y filtro por categoría, detalle, publicación, edición y eliminación (solo el dueño ve los botones de editar y eliminar). Cada propiedad puede tener una foto opcional, cargada como URL; si no tiene o la imagen no carga, se muestra un fondo con la inicial del título.
- **Categorías:** listado, detalle con las propiedades de esa categoría, creación, edición y eliminación.
- **Reservas:** reserva desde el detalle de una propiedad con el total estimado, listado de reservas propias y recibidas, edición, cancelación y eliminación.
- **Panel:** resumen con las propiedades publicadas y las próximas estadías.
- Estados de carga, mensajes de error y de éxito en todas las pantallas.
- Diseño responsivo, probado desde 320px hasta 2000px de ancho.

## Pantallas y rutas

| Ruta | Pantalla | Acceso |
| --- | --- | --- |
| `/` | Listado de propiedades | Público |
| `/properties/:id` | Detalle de propiedad y formulario de reserva | Público (reservar requiere sesión) |
| `/categories` | Listado de categorías | Público |
| `/categories/:id` | Detalle de categoría con sus propiedades | Público |
| `/login` | Ingreso | Público |
| `/register` | Registro | Público |
| `/verify/:token` | Verificación de cuenta | Público |
| `/dashboard` | Panel del usuario | Con sesión |
| `/properties/new` | Publicar propiedad | Con sesión |
| `/properties/:id/edit` | Editar propiedad | Con sesión (dueño) |
| `/categories/new` | Nueva categoría | Con sesión |
| `/categories/:id/edit` | Editar categoría | Con sesión |
| `/reservations` | Mis reservas y reservas recibidas | Con sesión |
| `/reservations/:id/edit` | Editar reserva | Con sesión (quien reservó) |

## Estructura

```
src/
  api/            Funciones que llaman a cada endpoint; client.js agrega el token y maneja errores
  context/        AuthContext: usuario logueado, login y logout
  components/     Piezas reutilizables (Navbar, ProtectedRoute, FormField, PropertyCard, ReservationForm...)
  pages/          Una página por pantalla
  utils/          Formato de fechas y precios
  styles/         Estilos globales
  App.jsx         Definición de rutas
  main.jsx        Punto de entrada
```

### Manejo de sesión

Al iniciar sesión, el token JWT y los datos básicos del usuario se guardan en `localStorage`. `client.js` agrega el header `Authorization: Bearer <token>` a cada petición. Si la API responde `401` a una petición que llevaba token (token vencido o inválido), se dispara el evento `session-expired`, el `AuthContext` cierra la sesión y las rutas protegidas redirigen al login.

Guardar el token en `localStorage` es la opción más simple, pero un script malicioso inyectado en la página podría leerlo (XSS). La alternativa más segura serían las cookies `httpOnly`, que complican la configuración de CORS y del despliegue.

## Variables de entorno

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `VITE_API_URL` | URL base de la API, sin barra final | `http://localhost:3000/api` |

Si no se define, se usa `http://localhost:3000/api`, así que en local funciona sin crear el archivo `.env`.

Las variables que empiezan con `VITE_` quedan incluidas en el código que se envía al navegador, así que nunca deben contener secretos.

## Instalación y ejecución local

Requisitos: Node.js 20 o superior y el backend corriendo.

```bash
npm install
npm run dev              # http://localhost:5173
```

Otros comandos:

```bash
npm run build      # genera la versión de producción en dist/
npm run preview    # sirve localmente la versión de producción
npm run lint       # revisa el código con oxlint
```

## Despliegue

La aplicación está desplegada en [Render](https://render.com) como **Static Site**:

1. Crear un **Static Site** a partir de este repositorio.
2. Build command: `npm install && npm run build`. Publish directory: `dist`.
3. Agregar la variable de entorno `VITE_API_URL` con la URL del backend desplegado, terminada en `/api`.
4. En **Redirects/Rewrites**, agregar la regla: Source `/*`, Destination `/index.html`, Action **Rewrite**. Así funciona recargar la página en rutas como `/properties/123` o abrir el enlace de verificación del email.

Después del despliegue, la URL del frontend se tiene que agregar en las variables `CORS_ORIGIN` y `FRONTEND_URL` del backend.

El archivo `vercel.json` cumple la misma función que la regla de reescritura, por si se prefiere desplegar en [Vercel](https://vercel.com).
