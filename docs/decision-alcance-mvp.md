# Decisión de alcance — Hospeda

Fecha: 2026-12-08

## Decisión aprobada
Se reduce Hospeda a un MVP sencillo con Firebase y se conservan las nueve pantallas exportadas de Stitch como referencias visuales.

## Cambios frente al alcance anterior
- Se elimina el rol administrador y toda moderación.
- Se elimina Google Auth; solo correo y contraseña.
- Se eliminan favoritos, reseñas, chat, pagos, notificaciones y PWA.
- Se simplifican búsqueda y filtros a destino y huéspedes.
- Se simplifica publicación a un formulario de una sola pantalla o pasos mínimos.
- Una misma cuenta puede reservar y publicar; no hay selector de roles.
- Las reservas se crean pendientes y el propietario confirma o rechaza.

## Cuidado con el repositorio
El ZIP incluye un `.env` local y una carpeta `.git`. No compartir el `.env` ni hacer commit de secretos. No borrar componentes/tipos/archivos existentes hasta comprobar referencias y compilar.

## Archivos SDD actualizados
- `docs/brief.md`
- `specs/spec.md`
- `specs/plan.md`
- `specs/tasks.md`

`docs/project-rules.md` se conserva como constitución del proyecto.
