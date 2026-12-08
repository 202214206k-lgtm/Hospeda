# Plan Técnico — Hospeda MVP simplificado

## 1. Decisión de arquitectura
Mantener el stack y la estructura existentes. No migrar ni recrear el proyecto. React consume Firebase mediante servicios separados; las páginas no deben contener consultas Firestore directamente.

## 2. Stack existente
- React 18, Vite 6, TypeScript 5.
- Tailwind CSS 3 y Poppins.
- `react-router-dom` para rutas.
- Firebase SDK 11: Authentication, Firestore y Storage.
- Vitest, React Testing Library y Firebase Emulator para pruebas.

No añadir librerías salvo que una necesidad concreta no pueda resolverse con las dependencias actuales.

## 3. Reutilización
Conservar y reutilizar:
- `src/components/ui/`: Button, Card, Badge, Modal, BottomSheet, Skeleton, StarRating.
- `src/components/feedback/`: EmptyState, ErrorState, Toast, SuspendedBanner (revisar si aplica; no crear función de suspensión).
- `src/components/navigation/` y `src/app/layouts/`.
- `src/hooks/useToast.ts`.
- `src/services/firebase.ts`.
- `src/utils/currency.ts`, `limaDate.ts`, `imageValidation.ts`, `textNormalize.ts` y pruebas útiles.
- Tipos existentes como base; retirar del flujo activo los tipos de Review y SearchFilters avanzados si no se usan, sin borrarlos hasta comprobar referencias.

`src/app/App.tsx` contiene actualmente una vista temporal de componentes base. Reemplazarla por el enrutador/layout cuando la tarea de rutas esté aprobada.

## 4. Estructura objetivo mínima
```text
src/
  app/                 # App, routes, guards mínimos
  pages/               # Explore, Search, ListingDetail, Booking, MyBookings,
                       # Access, Profile, HostDashboard, PublishListing
  components/          # reutilizar ui, feedback y navigation
  services/            # authService, userService, listingService,
                       # bookingService, storageService
  hooks/               # sesión y toast
  types/               # User, Listing, Booking
  utils/               # utilidades existentes
```
No crear capas, repositorios o abstracciones adicionales sin necesidad demostrable.

## 5. Rutas y acceso
- Públicas: `/`, `/buscar`, `/alojamiento/:id`, `/acceso`.
- Requieren sesión: `/alojamiento/:id/reservar`, `/reservas`, `/perfil`, `/anfitrion`, `/anfitrion/publicar`.
- El servicio y Security Rules verifican propiedad; ocultar botones en UI no es una medida de seguridad.
- No crear `AdminGuard`, `HostModeGuard` ni selector de roles. La propiedad de un alojamiento se verifica con `hostId === auth.uid`.

## 6. Firebase y datos
### Authentication
Correo/contraseña. No Google OAuth en esta versión.

### Firestore
Tres colecciones principales: `users`, `listings`, `bookings`; subcolección `listings/{id}/occupiedNights` para bloquear noches confirmadas.

### Storage
`listings/{uid}/{listingId}/{fileName}` para imágenes. El avatar puede posponerse; usar iniciales si no existe foto.

### Índices
Añadir únicamente índices requeridos por consultas reales implementadas. No conservar índices de reviews/favoritos/admin si quedan sin uso, previa comprobación.

## 7. Servicios
- `authService`: register, login, logout, auth state.
- `userService`: create/get/update perfil.
- `listingService`: listar activos, obtener por ID, buscar por destino/capacidad, crear/editar/pausar y listar por propietario.
- `storageService`: subir y eliminar imágenes de alojamientos.
- `bookingService`: crear solicitud, listar por huésped, listar por anfitrión, cancelar pendiente, aceptar/rechazar. Aceptar usa transacción y bloqueos por noche.

## 8. Seguridad
- Firestore: lectura pública solo de alojamientos activos; escritura de listings solo por `hostId`; bookings legibles por `guestId` o `hostId`; el huésped crea solicitudes propias en `PENDING`; solo anfitrión destinatario puede cambiar `PENDING` a `CONFIRMED` o `REJECTED`; impedir cambios de campos de identidad.
- Storage: escritura solo dentro de la carpeta del UID autenticado; validar tipo MIME y tamaño máximo de 5 MB.
- No confiar en cálculos o permisos del frontend. Validar propiedad, campos y transiciones en reglas; si una regla no puede garantizar una invariante transaccional, mantener la validación dentro de una transacción Firestore.
- Probar reglas con Emulator antes de conectar datos reales.

## 9. Reserva y concurrencia
1. El huésped crea una solicitud `PENDING`; no bloquea fechas.
2. El anfitrión acepta dentro de una transacción: leer los documentos `occupiedNights` para cada noche; si alguno existe, abortar; si todos están libres, crear los bloqueos y cambiar la reserva a `CONFIRMED`.
3. Rechazar cambia `PENDING` a `REJECTED`.
4. Cancelar por huésped solo se permite en `PENDING`; cambia a `CANCELLED`.
5. No implementar cancelación confirmada ni reembolso.

## 10. Diseño
Usar los nueve HTML de `design/stitch-export/` como referencia visual. No incrustar directamente los HTML como páginas de producción: reconstruir la interfaz en React con componentes reutilizables y adaptar el contenido a las funciones aprobadas. Mantener el ancho móvil de referencia y evitar complejidad de escritorio innecesaria.

## 11. Pruebas mínimas
- Unitarias: validación de fechas, moneda, imágenes y cálculos.
- Componentes: navegación, formularios y estados de carga/vacío/error.
- Servicios/reglas: acceso a datos propios, propiedad de alojamientos, creación de solicitudes, transición de estados y bloqueo de noches duplicadas.
- Manual: flujo huésped y flujo propietario en navegador.

## 12. Configuración y despliegue
- Mantener `.env` fuera de Git; `.env.example` contiene valores ficticios.
- Desarrollo local con Firebase Emulator.
- Despliegue Firebase Hosting solo después de pasar build, lint y pruebas.
- No cambiar el proyecto Firebase seleccionado ni ejecutar operaciones destructivas sin confirmación.

## 13. Orden de implementación
Fundación y rutas → autenticación → exploración/detalle → publicación → reservas → panel de anfitrión → pruebas y despliegue.
