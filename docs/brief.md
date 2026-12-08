# Brief del Proyecto — Hospeda (MVP simplificado)

## 1. Propósito
Hospeda es una aplicación web mobile-first que permite a las personas explorar alojamientos temporales, consultar sus detalles y enviar solicitudes de reserva. Los propietarios pueden publicar alojamientos y gestionar las solicitudes recibidas.

## 2. Objetivo del MVP
Entregar un flujo funcional y demostrable de principio a fin: una persona se registra, explora alojamientos, revisa uno, solicita una reserva y consulta su estado; un propietario publica un alojamiento y acepta o rechaza solicitudes.

## 3. Usuarios
- **Usuario/huésped:** se registra, explora alojamientos, solicita reservas y consulta/cancela sus solicitudes pendientes.
- **Propietario/anfitrión:** es el mismo tipo de cuenta; puede publicar y administrar sus propios alojamientos y responder solicitudes.
- No existe rol de administrador en esta versión. Una cuenta puede actuar como huésped y propietario sin cambiar de identidad.

## 4. Funcionalidades incluidas
1. Registro e inicio de sesión con correo y contraseña.
2. Explorar alojamientos publicados.
3. Búsqueda sencilla por destino y número de huéspedes.
4. Detalle del alojamiento con fotos, descripción, ubicación, capacidad y precio.
5. Solicitud de reserva con fecha de entrada, salida y cantidad de huéspedes.
6. Pantalla Mis reservas con estados y cancelación de solicitudes pendientes.
7. Perfil básico y cierre de sesión.
8. Publicar alojamiento con un formulario sencillo y carga de fotografías.
9. Panel de anfitrión básico: ver sus alojamientos y solicitudes; aceptar o rechazar solicitudes.

## 5. Fuera del MVP
- Pagos en línea y facturación.
- Chat, notificaciones push y correo transaccional.
- Favoritos, reseñas y calificaciones.
- Verificación de anfitriones, moderación y panel administrador.
- Inicio de sesión con Google.
- Filtros avanzados, mapas, recomendaciones y analítica.
- PWA/offline y publicación en tiendas móviles.
- Múltiples políticas de reserva, reserva inmediata y reglas complejas de cancelación.

## 6. Diseño y branding
- Nombre: Hospeda.
- Tipografía: Poppins.
- Colores de referencia: coral `#E85D4A`, verde `#2A9D8F`, fondo blanco y texto `#1F2933`. Respetar los tokens de contraste ya presentes en el código y en Stitch.
- Diseño mobile-first centrado hasta 430 px, conservando adaptación usable en pantallas mayores.
- Los nueve HTML de `design/stitch-export/01_explorar` a `09_publicar_alojamiento` son referencias visuales. Se conservan todos; se implementan los que correspondan al flujo del MVP y los demás quedan como referencia, sin crear funcionalidades adicionales por obligación.

## 7. Stack
- React + Vite + TypeScript.
- Tailwind CSS.
- Firebase Authentication (correo/contraseña), Cloud Firestore, Cloud Storage y Firebase Hosting.
- Vitest y React Testing Library para pruebas. Firebase Emulator para reglas y flujos críticos.

## 8. Criterio de éxito
El MVP se considera funcional cuando un usuario puede registrarse, iniciar sesión, explorar y ver alojamientos, enviar una solicitud y consultar su estado; un propietario puede publicar un alojamiento y aceptar o rechazar solicitudes sin permitir confirmar fechas ya ocupadas.

## 9. Principio de alcance
No agregar funcionalidades que no estén descritas en este brief. Cualquier ampliación requiere actualizar primero `brief.md`, `spec.md`, `plan.md` y `tasks.md` y recibir aprobación.
