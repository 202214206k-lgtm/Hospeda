# Hospeda — MVP visual y funcional

Esta versión adapta la identidad visual y los flujos de las nueve pantallas originales de Google Stitch, conservadas en `design/stitch-export/`.

## Qué cambió en esta mejora

- Página pública de explorar: ya no exige iniciar sesión para ver la aplicación.
- Catálogo inicial de seis alojamientos de demostración en Perú: Cusco, Lima, Arequipa, Paracas, Máncora y Valle Sagrado.
- Fotografías, descripciones, capacidad, calificación de muestra y precios de referencia en soles (PEN).
- Búsqueda por destino, filtros por categoría y orden por precio.
- Favoritos guardados en el navegador.
- Detalle de alojamiento con capacidad, precio, fechas, huéspedes y desglose del total.
- Registro e inicio de sesión mediante Firebase Authentication.
- Perfil de usuario guardado en Firestore.
- Publicación de alojamientos propios.
- Solicitudes de reserva para alojamientos propios publicados; el anfitrión puede aceptar o rechazar.
- Reservas de demostración con confirmación inmediata, guardadas en Firestore.
- Mis reservas y panel de anfitrión.
- Diseño responsive para escritorio y móvil, con paleta coral/verde azulado y tipografía Poppins basada en Stitch.

## Relación con las nueve pantallas Stitch

| Exportación Stitch | Implementación en Hospeda |
|---|---|
| `01_explorar` | Inicio público, destinos destacados y catálogo |
| `02_busqueda` | Búsqueda por texto, categorías y ordenamiento |
| `03_detalle` | Ventana de detalle del alojamiento |
| `04_confirmar_reserva` | Fechas, huéspedes, tarifa de servicio y total |
| `05_mis_reservas` | Pestaña Mis reservas |
| `06_login_registro` | Ventana de registro e inicio de sesión |
| `07_perfil` | Perfil y cierre de sesión |
| `08_panel_anfitrion` | Panel de alojamientos y solicitudes |
| `09_publicar_alojamiento` | Formulario de publicación |

Los HTML originales se mantienen como referencia y no se cargan directamente en React: sus estructuras y estilos se adaptaron a componentes React para que las acciones sean funcionales.

## Configuración local

1. Copia `.env.example` como `.env`.
2. Coloca la configuración de tu proyecto Firebase en `.env`. No publiques ni compartas este archivo.
3. Confirma `VITE_USE_EMULATORS=false`.
4. Ejecuta:

```bash
npm install
npm run dev
```

Para validar la compilación:

```bash
npm run build
```

## Configuración de Firebase

En Firebase Console:
1. Authentication → habilita Correo electrónico/Contraseña.
2. Cloud Firestore → crea la base de datos `(default)`.
3. Cloud Firestore → Reglas → publica el contenido de `firestore.rules`.

También puedes publicar las reglas desde la terminal con Firebase CLI:

```bash
firebase login
firebase deploy --only firestore:rules --project hospeda-bfe17
```

Para publicar la web:

```bash
npm run build
firebase deploy --only hosting --project hospeda-bfe17
```

## Datos de demostración y alcance

- El catálogo se muestra incluso antes de iniciar sesión.
- Al iniciar sesión, la aplicación intenta crear seis documentos de demostración en Firestore, con identificadores fijos (`demo-*`) y anfitrión de demostración. Las reglas permiten crear únicamente esos identificadores y los precios definidos en ellas.
- Las reservas de esos alojamientos de demostración se confirman automáticamente. Esto permite probar el flujo de huésped sin necesitar una segunda cuenta anfitriona.
- Los alojamientos publicados por usuarios reales generan solicitudes pendientes que el anfitrión puede aceptar o rechazar.
- Los favoritos se guardan localmente en el navegador, no en Firestore.
- Las fotografías de muestra usan URLs externas de Unsplash. La publicación propia permite indicar una URL de imagen; no incluye subida de archivos a Firebase Storage.
- No incluye pagos reales, chat, reseñas verificadas, verificación de identidad ni bloqueo transaccional de noches. No debe utilizarse para cobros ni reservas comerciales reales sin completar esos controles.
- Los importes son valores ilustrativos de demostración, no tarifas verificadas de alojamientos reales.

## Seguridad y secretos

- `.env` no debe incluirse en el repositorio ni en ZIP compartidos.
- `.env.example` es una plantilla; completa la API key localmente.
- Las reglas de Firestore restringen perfiles, publicaciones y reservas.
- Las reglas contienen una excepción acotada para los seis alojamientos de demostración. Antes de un despliegue comercial, elimina los datos y la excepción `demo-*` y aplica reglas de disponibilidad y reserva transaccional.
