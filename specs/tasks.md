# Tareas de Implementación — Hospeda MVP simplificado

> Esta lista sustituye el backlog anterior de 46 tareas. Las tareas T-001 a T-009 se conservan como completadas porque sus resultados están presentes en el ZIP. Antes de marcar una tarea nueva como terminada, ejecutar su criterio de aceptación.

## Fase 0 — Base existente
- [x] **T-001 — Verificar prerrequisitos del entorno local.** Proyecto Vite/Node y estructura local presentes en el ZIP.
- [x] **T-002 — Inicializar proyecto Vite + React + TypeScript estricto.** Evidencia: `package.json`, `vite.config.ts`, `tsconfig*`.
- [x] **T-003 — Configurar Tailwind CSS y tokens visuales de Stitch.** Evidencia: `tailwind.config.ts`, `src/styles/index.css`.
- [x] **T-004 — Configurar Firebase SDK, Emulator e índices iniciales.** Evidencia: `src/services/firebase.ts`, `firebase.json`, `firestore.indexes.json`.
- [x] **T-005 — Definir tipos e interfaces iniciales de dominio.** Simplificar a User, Listing y Booking al integrar; no borrar tipos sin revisar referencias.
- [x] **T-006 — Implementar utilidades de fechas `America/Lima` y pruebas.** Reutilizar `limaDate.ts` donde corresponda.
- [x] **T-007 — Implementar utilidades de moneda, imágenes y texto con pruebas.** Reutilizar las existentes.
- [x] **T-008 — Crear componentes UI base reutilizables.** Evidencia: `src/components/ui/` y `src/components/feedback/`.
- [x] **T-009 — Crear shell móvil, navegación y toast.** Evidencia: `src/app/layouts/`, `src/components/navigation/`, `src/hooks/useToast.ts`.

## Fase 1 — Integración de aplicación y autenticación
- [ ] **T-010 — Auditar dependencias y fijar alcance.** Revisar referencias antes de borrar/renombrar; documentar componentes y tipos que se reutilizan. No eliminar pantallas Stitch.
  - Aceptación: `npm run build` y `npm test` siguen pasando; lista de código reutilizable identificada.
- [ ] **T-011 — Configurar rutas y layout real.** Reemplazar la vista temporal de `App.tsx`; crear rutas públicas y privadas mínimas para las nueve pantallas definidas en `spec.md`.
  - Aceptación: todas las rutas renderizan placeholder correcto; visitante no accede a rutas privadas.
- [ ] **T-012 — Implementar sesión y autenticación email/contraseña.** Crear `authService`, contexto/hook de sesión y pantallas de login/registro usando Stitch 06.
  - Aceptación: registro, login, logout, persistencia de sesión y errores probados en Emulator.
- [ ] **T-013 — Implementar perfil básico.** Leer/editar nombre y cerrar sesión usando Stitch 07; avatar opcional queda fuera.
  - Aceptación: usuario solo puede editar su propio perfil.

## Fase 2 — Alojamientos y pantallas públicas
- [ ] **T-014 — Implementar tipos y servicios de alojamientos.** Simplificar `Listing`; crear `listingService` para listar activos, detalle, búsqueda por destino/capacidad y CRUD del propietario.
  - Aceptación: consultas paginadas o limitadas; no se consultan colecciones de reviews/favorites/admin.
- [ ] **T-015 — Implementar Explorar, Búsqueda y Detalle.** Usar Stitch 01, 02 y 03; reutilizar Card, Skeleton, EmptyState y ErrorState.
  - Aceptación: las tres pantallas consumen Firestore y cubren carga, vacío, error y alojamiento inexistente.
- [ ] **T-016 — Implementar publicación y gestión de alojamientos.** Formulario sencillo basado en Stitch 09; subir 1–5 imágenes a Storage; listar y pausar/activar publicaciones propias en Stitch 08.
  - Aceptación: solo el propietario puede modificar sus alojamientos; fotos visibles tras recargar.

## Fase 3 — Reservas
- [ ] **T-017 — Implementar solicitudes y reglas de reserva.** Crear `bookingService`: solicitud `PENDING`, listado huésped/anfitrión, cancelar pendiente, aceptar/rechazar y bloqueo transaccional de noches al confirmar.
  - Aceptación: una misma noche no puede confirmarse para dos reservas; fallo transaccional no deja bloqueos parciales.
- [ ] **T-018 — Implementar Confirmar reserva y Mis reservas.** Usar Stitch 04 y 05; validar fechas, capacidad, propietario y estados.
  - Aceptación: huésped crea solicitud y ve estado actualizado; puede cancelar solo si sigue pendiente.
- [ ] **T-019 — Implementar panel de anfitrión.** Mostrar alojamientos propios y solicitudes pendientes; acciones aceptar/rechazar; no implementar KPIs complejos.
  - Aceptación: solo aparecen datos del usuario autenticado y se reflejan cambios de estado.

## Fase 4 — Seguridad, calidad y entrega
- [ ] **T-020 — Simplificar y probar Security Rules.** Reglas para `users`, `listings`, `bookings`, `occupiedNights` y Storage; retirar reglas antiguas de funcionalidades fuera de alcance solo tras verificar referencias.
  - Aceptación: Emulator demuestra lectura pública solo de listings activos, propiedad de datos y transiciones válidas de reservas.
- [ ] **T-021 — Pruebas de flujo integral.** Ejecutar pruebas de servicios/componentes y recorrido manual huésped-propietario.
  - Aceptación: registro → explorar → detalle → solicitud → aceptar/rechazar → ver estado; publicación → aparece en explorar.
- [ ] **T-022 — Verificación final y despliegue.** Ejecutar `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`; desplegar Hosting solo con aprobación y configuración revisada.
  - Aceptación: todos los comandos pasan, capturas de pantallas principales y URL de demo documentada.

## Ruta crítica
T-011 → T-012 → T-014 → T-015 → T-017 → T-018 → T-020 → T-021 → T-022.

## Regla de trabajo
Trabajar una tarea a la vez. Antes de editar, leer los archivos implicados. Al terminar, ejecutar el criterio de aceptación, actualizar esta lista y resumir archivos modificados. No iniciar una tarea dependiente si la anterior no está validada.
