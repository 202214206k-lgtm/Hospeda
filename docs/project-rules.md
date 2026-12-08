# Constitución del Proyecto (SDD) — Hospeda

Este documento define las reglas innegociables que rigen todo el ciclo de vida de **Hospeda**. Cualquier decisión técnica, diseño o implementación debe respetar esta constitución.

---

## 1. Identidad del Proyecto

- **Nombre:** Hospeda
- **Propósito:** Conectar a personas que buscan alojamiento temporal (**Huéspedes**) con anfitriones que ofrecen espacios (**Anfitriones**), bajo la moderación de un **Administrador**.
- **Tipo de producto:** Aplicación web progresiva (**PWA mobile-first**), instalable desde el navegador y desplegada como web app en Firebase Hosting (sin publicación en tiendas de aplicaciones en el MVP).
- **Stack tecnológico:**
  - **Frontend:** React + Vite + TypeScript.
  - **Backend / BaaS:** Firebase (Authentication, Firestore, Storage, Hosting) en plan **Blaze** con alerta de presupuesto de **USD 1**, sin Cloud Functions en el MVP.

---

## 2. Gobernanza SDD (Spec-Driven Development)

1. **Planificación antes de código:** Ninguna funcionalidad, pantalla, modelo de datos o regla de seguridad se codifica sin estar descrita en [specs/spec.md](../specs/spec.md) y planificada en [specs/plan.md](../specs/plan.md), y sin contar con la aprobación explícita de `docs/project-rules.md`, `specs/spec.md` y `specs/plan.md`.
2. **Fuente única de verdad:** Todo cambio de alcance, flujo, regla de negocio o arquitectura debe actualizarse y aprobarse primero en el documento `.md` correspondiente (`/docs/brief.md`, `/docs/project-rules.md`, `/specs/spec.md`, `/specs/plan.md` o `/specs/tasks.md`) antes de modificar código fuente.
3. **Ubicación oficial de artefactos SDD:**
   - `/docs`: `brief.md`, `project-rules.md`
   - `/specs`: `spec.md`, `plan.md`, `tasks.md`, `walkthrough.md`

---

## 3. Idioma y Nomenclatura

- **En español:** Toda la interfaz de usuario (textos, etiquetas, mensajes de error, estados vacíos, validaciones visibles, fechas y políticas) y toda la documentación del proyecto (`/docs`, `/specs`, `README.md`).
- **En inglés:** Todo el código fuente (`/src`, reglas y scripts), incluyendo nombres de archivos, carpetas, componentes, funciones, hooks, variables, tipos/interfaces, propiedades de documentos Firestore, comentarios técnicos y mensajes de commit.

---

## 4. Convenciones de Código y Estructura de `/src`

### Reglas de código
- **TypeScript estricto:** `strict: true` obligatorio en `tsconfig.json`. Prohibido usar `any` (emplear `unknown` y validación explícita cuando sea necesario).
- **React moderno:** Únicamente componentes funcionales con Hooks; prohibidos los componentes de clase.
- **Separación de responsabilidades:** Los componentes de UI no deben contener lógica directa de Firebase; el acceso a datos y reglas de negocio reside en `services/` y `hooks/`.
- **No duplicación:** Extraer lógica repetida en utilidades, hooks o componentes reutilizables.

### Convención de nombres
- **Componentes React:** `PascalCase.tsx` (ej. `ListingCard.tsx`, `BottomNav.tsx`).
- **Hooks personalizados:** `camelCase.ts` con prefijo `use` (ej. `useAuth.ts`, `useAvailability.ts`).
- **Servicios, tipos, utilidades y configuración:** `camelCase.ts` (ej. `bookingService.ts`, `formatCurrency.ts`, `listing.ts`).
- **Carpetas en `/src`:** minúsculas o `kebab-case`.

### Estructura estándar de `/src`
```text
src/
├── app/          # Enrutamiento, providers globales y shell móvil (430 px)
├── components/   # Componentes UI reutilizables (botones, tarjetas, modales, BottomNav)
├── features/     # Módulos por dominio:
│                 #   auth, explore, search, listings, bookings,
│                 #   favorites, reviews, host, profile, admin
├── hooks/        # Hooks compartidos entre módulos
├── services/     # Configuración de Firebase y servicios (Auth, Firestore, Storage)
├── types/        # Tipos e interfaces del dominio en TypeScript
├── utils/        # Formateadores (PEN, fechas), validadores y helpers puros
└── styles/       # Configuración de estilos globales, tokens y tipografía
```

---

## 5. Branding, UI y Fidelidad Visual

1. **Referencia oficial obligatoria:** Los prototipos HTML en `/design/stitch-export/` (`01_explorar/code.html` a `09_publicar_alojamiento/code.html`) son la referencia visual oficial. Las pantallas del MVP sin mockup propio deben construirse reutilizando exactamente los mismos tokens, radios, espaciados, sombras y patrones de Stitch.
2. **Layout mobile-first centrado:** En móvil, tablet y escritorio, la aplicación se mantiene centrada a un ancho máximo de **`430 px`** simulando una app móvil. No hay diseño multi-columna en el MVP.
3. **Paleta oficial (tokens de Stitch con contraste WCAG):**
   - Primario accesible (botones, enlaces y estados activos): `#C9402E` (`light-primary`), contenedor `#FFEDEA` (`light-primary-container`), texto en contenedor `#680100`.
   - Secundario accesible (badges e información): `#1B7A6E` (`light-secondary`), contenedor `#E0F5F2` (`light-secondary-container`), texto en contenedor `#003731`.
   - Acentos de marca: coral `#E85D4A` (estrellas, favoritos, acentos) y verde azulado `#2A9D8F`.
   - Superficies y neutros: fondo `#FFFFFF`, contenedores `#F8F9FA`, `#F1F3F5` y `#E5E7EB`, texto principal `#1F2933`, texto secundario `#4B5563`, bordes `#E5E7EB`.
   - Estados semánticos: éxito `#238479`, advertencia `#B36205`, error `#BA1A1A`.
4. **Tipografía e iconografía:** Fuente **Poppins** (`400`, `500`, `600`, `700`) con `tabular-nums` en precios, fechas y métricas. Iconos **Material Symbols Outlined**.
5. **Moneda, fechas y formatos:**
   - Moneda única: **`PEN` (`S/`)**.
   - Zona horaria oficial: **`America/Lima`**. Las noches se guardan como fechas **`YYYY-MM-DD`** y los instantes (creación, cancelación, check-in) como **`Timestamp`** de Firestore. El check-in se considera a las **`15:00`** hora de Lima para el cálculo de las 48 horas.
6. **Navegación inferior fija (4 elementos):**
   - **Huésped:** `Explorar`, `Favoritos`, `Reservas`, `Perfil`.
   - **Modo Anfitrión:** `Hoy`, `Alojamientos`, `Reservas`, `Perfil`.
   - **Administrador:** Ruta `/admin` sin pestaña en la barra inferior, accesible únicamente para rol `admin`.
7. **Accesibilidad móvil:** Áreas táctiles mínimas de `44 px` (`48 px`–`52 px` en acciones principales), atributos ARIA semánticos y foco visible.
8. **PWA:** Manifest instalable, íconos de app y Service Worker con caché del *app shell* y *assets* estáticos (sin persistencia de datos offline en el MVP).

---

## 6. Seguridad

1. **Manejo de credenciales:** Todas las claves de configuración de Firebase y entorno deben vivir exclusivamente en archivos `.env` (`VITE_*`) ignorados por Git (`.gitignore`). Está prohibido subir secretos, llaves o archivos JSON de cuentas de servicio al repositorio. Se debe proveer un `.env.example` sin valores reales.
2. **Security Rules obligatorias:** El repositorio debe mantener `firestore.rules` y `storage.rules` explícitas bajo principio de mínimo privilegio (prohibido dejar reglas abiertas `allow read, write: if true`).
3. **Validación en cliente y en reglas:**
   - **Autenticación y estado de cuenta:** Solo usuarios autenticados y no suspendidos pueden crear o modificar recursos propios.
   - **Roles y moderación:** El rol `admin` se asigna manualmente en Firestore y no puede ser auto-asignado desde el cliente. Ningún usuario puede modificar en su propio documento los campos `role`, `suspended` ni `verified`; solo `admin` puede hacerlo, así como ocultar alojamientos, suspender usuarios y otorgar la insignia "Anfitrión verificado".
   - **Disponibilidad atómica:** La reserva de fechas debe ejecutarse mediante transacción de Firestore en cliente sobre documentos por noche (`listings/{listingId}/nights/{date}`, con `date` en formato `YYYY-MM-DD`), respaldada por `firestore.rules` para impedir reservas solapadas.
   - **Regla de cancelación:** Solo se permite cancelar hasta 48 horas antes del check-in (considerando las `15:00` hora `America/Lima`); después no es posible cancelar (no hay cancelación pagada en el MVP). La regla se valida tanto en UI como en `firestore.rules`.
   - **Storage:** `storage.rules` debe validar autenticación, propiedad de carpeta/recurso, tipo MIME de imagen y límite de tamaño por archivo.

---

## 7. Git y Control de Versiones

- **Commits pequeños y atómicos:** Cada cambio debe corresponder a una unidad lógica o tarea específica.
- **Formato convencional obligatorio (en inglés):**
  - `feat(<scope>): <short description>` — nueva funcionalidad.
  - `fix(<scope>): <short description>` — corrección de errores.
  - `docs(<scope>): <short description>` — cambios en documentación y artefactos SDD.
  - `chore(<scope>): <short description>` — configuración, dependencias, tooling o mantenimiento.
- **Higiene del repositorio:** Prohibido versionar `.env`, `.env.*`, `node_modules/`, `dist/` o archivos temporales.

---

## 8. Calidad y Criterio de Terminado

Una tarea de `specs/tasks.md` **no puede marcarse como completada** hasta cumplir simultáneamente:
1. **Compilación limpia:** `tsc --noEmit` y build de Vite (`npm run build`) exitosos sin errores de tipos ni roturas de bundle.
2. **Pruebas aprobadas:** Todas las pruebas correspondientes a la tarea ejecutadas y en verde después de la última edición:
   - **Pruebas unitarias y de componentes:** `Vitest` + `React Testing Library`.
   - **Pruebas de Security Rules (`firestore.rules` y `storage.rules`):** `@firebase/rules-unit-testing` con `Firebase Emulator Suite`.
3. **Verificación funcional y visual:** Manejo completo de estados de carga, error y vacío en español, y fidelidad visual con `/design/stitch-export/` en un viewport de `430 px`.
