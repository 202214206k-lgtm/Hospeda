# Especificación Funcional — Hospeda MVP

## 1. Alcance
Hospeda conecta huéspedes con propietarios de alojamientos temporales. Esta versión cubre autenticación básica, exploración, búsqueda sencilla, detalle, solicitud de reserva, consulta de reservas y publicación/gestión básica por el propietario.

### Incluido
- Correo y contraseña mediante Firebase Authentication.
- Explorar y buscar alojamientos activos.
- Ver detalle de un alojamiento.
- Enviar una solicitud con fechas y huéspedes.
- Ver reservas propias y su estado.
- Cancelar una solicitud que siga pendiente.
- Publicar, editar y pausar alojamientos propios.
- Aceptar o rechazar solicitudes recibidas.
- Perfil básico y cierre de sesión.

### Excluido
Pagos, Google Auth, favoritos, reseñas, chat, notificaciones, administración, moderación, verificación, filtros avanzados, mapas, PWA/offline y paneles analíticos.

## 2. Actores y permisos
- **Usuario autenticado:** puede leer alojamientos activos, crear solicitudes propias, leer sus reservas y editar su perfil básico.
- **Propietario:** además puede crear/editar/pausar sus alojamientos y leer/gestionar solicitudes dirigidas a sus alojamientos.
- Una misma cuenta puede reservar y publicar. No se requiere selector de rol ni aprobación administrativa.
- Usuario no autenticado: puede explorar y consultar detalles públicos; debe iniciar sesión para reservar o publicar.

## 3. Pantallas y rutas
| Ruta | Pantalla | Referencia Stitch | Alcance |
|---|---|---|---|
| `/` | Explorar | `01_explorar` | Implementar |
| `/buscar` | Búsqueda | `02_busqueda` | Implementar búsqueda simple: destino y huéspedes |
| `/alojamiento/:id` | Detalle | `03_detalle` | Implementar |
| `/alojamiento/:id/reservar` | Solicitar reserva | `04_confirmar_reserva` | Implementar |
| `/reservas` | Mis reservas | `05_mis_reservas` | Implementar |
| `/acceso` | Login/registro | `06_login_registro` | Implementar |
| `/perfil` | Perfil | `07_perfil` | Implementar versión básica |
| `/anfitrion` | Panel anfitrión | `08_panel_anfitrion` | Implementar listado/resumen sencillo, sin KPIs complejos |
| `/anfitrion/publicar` | Publicar alojamiento | `09_publicar_alojamiento` | Implementar formulario simplificado |

Las nueve referencias se conservan. No es obligatorio replicar secciones visuales que representen funciones excluidas.

## 4. Historias de usuario
### HU-01 — Explorar
Como visitante, quiero ver alojamientos activos para descubrir opciones disponibles.
**Aceptación:** la pantalla muestra tarjetas con imagen, título, ubicación y precio; contempla carga, vacío y error.

### HU-02 — Buscar
Como visitante, quiero filtrar por destino y número de huéspedes.
**Aceptación:** búsqueda sencilla sobre los campos disponibles; sin filtros avanzados ni disponibilidad garantizada en resultados.

### HU-03 — Ver detalle
Como visitante, quiero consultar fotos, descripción, ubicación, capacidad y precio antes de solicitar.
**Aceptación:** la pantalla obtiene el alojamiento desde Firestore y muestra estado no encontrado si no existe o no está activo.

### HU-04 — Crear cuenta e iniciar sesión
Como persona usuaria, quiero registrarme e iniciar sesión con correo y contraseña.
**Aceptación:** Firebase Auth gestiona sesión; se crea/actualiza el documento de perfil; errores se muestran de forma comprensible.

### HU-05 — Solicitar reserva
Como usuario autenticado, quiero enviar fechas y cantidad de huéspedes.
**Aceptación:** valida fechas futuras, salida posterior a entrada y capacidad; crea una reserva `PENDING`. No se realiza cobro y la solicitud no queda confirmada automáticamente.

### HU-06 — Consultar/cancelar reservas
Como huésped, quiero ver mis solicitudes y cancelar las que siguen pendientes.
**Aceptación:** solo el propietario de la reserva puede leerla; solo puede cancelar si está `PENDING`.

### HU-07 — Publicar y administrar alojamiento
Como propietario, quiero crear, editar y pausar mis alojamientos.
**Aceptación:** solo el propietario autenticado puede modificar sus publicaciones; se exige título, descripción, ubicación, capacidad, precio y al menos una foto.

### HU-08 — Gestionar solicitudes
Como propietario, quiero aceptar o rechazar solicitudes recibidas.
**Aceptación:** solo el propietario del alojamiento puede responder; al aceptar se verifica y bloquea la disponibilidad; si alguna noche ya está ocupada, la operación falla sin confirmar la reserva.

### HU-09 — Perfil
Como usuario, quiero consultar y actualizar mi nombre y cerrar sesión.
**Aceptación:** solo puede modificar su propio perfil; correo gestionado por Firebase Auth.

## 5. Reglas de negocio
- Moneda: soles peruanos (PEN), mostrados como `S/`.
- Precio por noche: número positivo. No se calcula tarifa de servicio en este MVP.
- Una solicitud tiene `checkIn`, `checkOut`, `guestCount`, `listingId`, `guestId`, `hostId`, `status`, `createdAt`.
- Estados permitidos: `PENDING`, `CONFIRMED`, `REJECTED`, `CANCELLED`.
- Crear solicitud genera `PENDING`; solo el anfitrión puede confirmar o rechazar.
- Las solicitudes pendientes no bloquean fechas. Al confirmar, una transacción crea un documento de ocupación por cada noche `[checkIn, checkOut)`. Si alguna noche existe, no se confirma.
- El huésped puede cancelar únicamente solicitudes pendientes. La cancelación de una reserva confirmada queda fuera del MVP.
- Un alojamiento pausado no aparece en Explorar ni admite nuevas solicitudes.
- El propietario no puede reservar su propio alojamiento.
- Las fechas se interpretan en `America/Lima`; salida debe ser posterior a entrada.
- Fotos: JPG, PNG o WEBP, hasta 5 MB cada una; máximo 5 imágenes por alojamiento.

## 6. Modelo de datos Firestore
### `users/{uid}`
`uid`, `name`, `email`, `photoURL` (opcional), `createdAt`, `updatedAt`.

### `listings/{listingId}`
`hostId`, `title`, `description`, `city`, `address` (texto mostrado de forma controlada), `guestCapacity`, `pricePerNight`, `photoUrls[]`, `status` (`ACTIVE` o `PAUSED`), `createdAt`, `updatedAt`.

### `bookings/{bookingId}`
`listingId`, `listingTitle` (snapshot), `listingPhotoUrl` (snapshot), `guestId`, `hostId`, `checkIn`, `checkOut`, `guestCount`, `total`, `status`, `createdAt`, `updatedAt`.

### `listings/{listingId}/occupiedNights/{YYYY-MM-DD}`
Documento de bloqueo creado al confirmar una reserva. Contiene `bookingId` y `createdAt`. No se crea para solicitudes pendientes.

No crear colecciones de reviews, favorites, admin ni analytics en este MVP.

## 7. Validaciones y errores
- Formularios con campos obligatorios y mensajes junto al campo.
- Precio mayor que cero; capacidad entre 1 y 20.
- Al menos una imagen y máximo cinco.
- Fecha de entrada no anterior al día actual en Lima; salida posterior a entrada.
- No permitir reservar el propio alojamiento.
- Manejar sesión expirada, permisos denegados, documento inexistente, error de red y fechas ocupadas.
- Todas las pantallas deben tener estados de carga, vacío y error cuando corresponda.

## 8. Requisitos no funcionales
- TypeScript estricto; evitar `any`.
- Componentes reutilizables y separación entre páginas, servicios y tipos.
- Diseño mobile-first coherente con Stitch y tokens existentes.
- Security Rules de Firestore y Storage con mínimo privilegio.
- No incluir secretos en el repositorio; `.env` local y `.env.example` ficticio.
- Accesibilidad básica: labels, foco visible, botones semánticos y contraste suficiente.

## 9. Fuera de alcance explícito
Google Auth, roles administrativos, reseñas, favoritos, pagos, chat, notificaciones, PWA, mapas, moderación, verificación, filtros complejos y cancelación de reservas confirmadas.
