# DESIGN_MASTER — Plantilla Maestra Dental (JC Labs)

Sistema de diseño reutilizable para clínicas odontológicas (Perio Dent como implementación base; clonable para Bel Dent y Liandent reemplazando únicamente tokens de marca, activos en `public/img/` y archivo `src/config/brand.ts`).

---

## 1. Paleta 60 / 30 / 10 (Perio Dent)

| Rol | Token CSS / Tailwind | Valor | Uso |
|---|---|---|---|
| Fondo principal (60%) | `--blanco` / `bg-surface` | `#FFFFFF` | Lienzo principal, hero izquierdo, secciones alternadas, tablas y tarjetas planas |
| Superficie suave | `--gris` / `bg-soft` | `#E6F7FB` | Hover de filas de especialidades, sección de casos, barras base del CRM, footer |
| Tinta profunda | `--tinta` / `text-ink` | `#06364A` | Titulares, texto principal, bordes de contraste fuerte, hover de CTAs |
| Tinta secundaria | `--suave` / `text-ink-muted` | `#06364A99` (`rgba(6,54,74,0.60)`) | Metadatos, etiquetas de tabla, pies informativos |
| Cuerpo legible | `text-ink-body` | `#06364AC7` (`rgba(6,54,74,0.78)`) | Párrafos de lectura y descripciones |
| Acento primario (30%) | `--celeste` / `bg-celeste` | `#00AFD1` | Sección Asistente 24/7, barras del gráfico semanal, embudo base |
| Acento de acción (10%) | `--verde` / `bg-emerald` | `#0B8A48` | CTA principal, botón de acceso CRM, barra del día actual, cierre de embudo y estado Urgencia |
| Línea arquitectónica | `--linea` / `border-line` | `#06364A1F` (`rgba(6,54,74,0.12)`) | Divisores `1px`, bordes de inputs y filas |

---

## 2. Tipografía

- **Titulares y KPIs**: `Plus Jakarta Sans` (`700`, `800`), `letter-spacing: -0.035em`.
- **Cuerpo e interfaz**: `Inter` (`400`, `500`, `600`), `line-height: 1.5`.
- **Cifras tabulares**: `font-variant-numeric: tabular-nums` obligatorio en métricas, KPIs, horarios, teléfonos y montos del tarifario.
- **Escala**:
  - `H1`: `clamp(2.5rem, 5.4vw, 5.25rem)`, `leading-[0.98]`, `font-extrabold`
  - `H2`: `clamp(1.95rem, 3.8vw, 3.35rem)`, `leading-[1.03]`, `font-extrabold`
  - `H3` (lista especialidades): `clamp(1.375rem, 2.3vw, 2rem)`, `leading-[1.15]`, `font-bold`
  - Cuerpo: `15px–18px` (`text-[15px]` a `text-[18px]`)

---

## 3. Reglas anti-AI-slop (prohibiciones estrictas)

- **Prohibido**: `Instrument Serif`, cursivas de color en títulos, pastillas/kickers decorativos arriba del `H1`, íconos de destellos (`✨`), flechas decorativas dentro de botones, sombras difusas exageradas, tarjetas repetitivas en cuadrícula uniforme.
- **Copy prohibido**: "revoluciona", "potencia", "descubre más", "saber más", "soluciones innovadoras", reseñas o métricas inventadas, precios fijos no confirmados.
- **Conversión con prueba real**: ubicación y trayectoria visibles junto al CTA (`Calle Real N° 582, Huancayo` | `Desde 2016`), nota discreta bajo el botón de WhatsApp (`Se abrirá WhatsApp — toca Enviar para activar el asistente`).

---

## 4. Estados obligatorios de componentes

Todos los elementos interactivos implementan los 5 estados base + estados de datos en el CRM:

- `hover`: cambio limpio de fondo/tinta en `180–250ms` con `cubic-bezier(0.22, 1, 0.36, 1)`. Sin desplazar layout.
- `focus-visible`: `outline: 2px solid #06364A; outline-offset: 3px` en todos los botones, enlaces, inputs y selects.
- `active`: `active:scale-[0.96]` (anticipation táctil en botones y controles).
- `disabled`: `opacity-50 cursor-not-allowed pointer-events-none`.
- `prefers-reduced-motion: reduce`: desactiva desplazamientos/transiciones largas y mantiene cambios de estado instantáneos.
- **CRM (`#/crm`)**:
  - `empty`: mensaje claro cuando la búsqueda no arroja pacientes o cuando no hay citas pendientes, con botón para limpiar búsqueda.
  - `loading`: transición breve y feedback discreto al restablecer datos o guardar registros.
  - `error`: validación inline en montos numéricos del tarifario (`>= 0`, máximo `99999`) y en el alta manual de citas, más parseo seguro de `localStorage` con respaldo automático a datos semilla.

---

## 5. Mapa de Motion (únicamente 4 animaciones)

Curva global única: `cubic-bezier(0.22, 1, 0.36, 1)` (nunca `linear`). Prohibido añadir fade-ins repetitivos en cada sección.

1. **Hero y Login (`mount`)**: `Split Screen Slide-in` en ambas columnas + `Masked Line Reveal` con stagger `60ms` y follow-through `8px`. En móvil (`<900px`) se simplifica a entrada vertical corta (`8px`) sin desplazamiento lateral para evitar overflow.
2. **Especialidades (`hover`)**: `Row Slide & Highlight` (`padding-left: 16px` + fondo `#E6F7FB`, `300ms`).
3. **Casos clínicos (`viewport once` + `click`)**: `Image Clip Reveal` mediante `clip-path` + modal accesible con `Overshoot` (`scale 0.96 → 1.04 → 1`).
4. **Asistente 24/7 (`viewport once`)**: `Chat FAQ on Scroll` — al entrar en pantalla ejecuta un intercambio breve de 2 mensajes con indicador corto de escritura y revela los chips clicables.

---

## 6. Arquitectura de 3 rutas (Nginx estático)

- `vite.config.ts`: `base: './'` (funciona tanto en `/` como en `/demos/<clinica>/`).
- Router: `HashRouter` (`#/`, `#/login`, `#/crm`) — cero 404 al recargar en Nginx estático.
- Activos: siempre rutas relativas `./img/...`.

---

## 7. Checklist rápido para clonar a Bel Dent o Liandent

1. Actualizar los 6 colores en `tailwind.config.js` y `src/index.css` respetando la proporción 60/30/10.
2. Reemplazar `public/img/logo-*.jpg`, `public/img/isotipo-*.png`, `public/img/hero-clinica.jpg`, las 3 fotos de casos y `public/og-preview.jpg`.
3. Editar únicamente `src/config/brand.ts` y `src/data/clinicData.ts` (dirección, horarios, WhatsApp, correo, 7 especialidades y semilla CRM).
4. Actualizar meta tags Open Graph y `<title>` en `index.html`.
5. Ejecutar `npm run build` y validar en `375px`, `768px` y `1440px`.
