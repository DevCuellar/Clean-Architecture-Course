# SPEC 01 — Iconografía unificada y navbar solo con iconos

> **Status:** Implementado
> **Date:** 2026-12-28
> **Objective:** Unificar toda la iconografía de la app con `@expo/vector-icons` (Ionicons) a través de un componente `<Icon/>` central, dejar el navbar inferior solo con iconos sin texto y sustituir los glyphs Unicode y los iconos dibujados a mano por iconos reales en toda la presentación.

---

## Section 1 — Por qué existe esta spec

Hoy la iconografía está fragmentada y es inconsistente entre plataformas:

- El navbar (`src/app/(tabs)/_layout.tsx`) usa glyphs Unicode (`◐`, `≡`, `⚙`) renderizados con fuente mono; no son iconos reales y se ven distinto según el sistema.
- `collapsible.tsx` usa `expo-symbols` (SF Symbols), una segunda librería de iconos solo para un chevron.
- Hay iconos dibujados a mano con `View` (la lupa del buscador en `compras.tsx`) y símbolos de texto como icono (`‹` volver, `✕` cerrar).

Esto genera dos librerías de iconos, inconsistencia visual en web/Android/iOS y UI sin iconos donde ayudarían. Esta spec consolida todo en una sola fuente (`@expo/vector-icons`, familia Ionicons) detrás de un componente reutilizable.

---

## Scope

**In:**

- Añadir `@expo/vector-icons` como librería única de iconos y verificar su instalación con `@expo/agent-cli`.
- Crear el componente central `src/shared/presentation/components/garantias/icon.tsx` que envuelve `Ionicons` (props: `name`, `size`, `color`), como único punto de uso de iconos.
- Rehacer el navbar `src/app/(tabs)/_layout.tsx`: las tres pestañas (Resumen, Compras, Ajustes) muestran **solo icono, sin etiqueta de texto**; el FAB `+` usa un icono real; cada pestaña mantiene `accessibilityLabel` con su nombre.
- Migrar `collapsible.tsx` de `expo-symbols` a `<Icon/>` y **eliminar la dependencia `expo-symbols`** de `package.json`.
- Barrido completo de la UI de presentación añadiendo/reemplazando iconos donde aportan (lista concreta en el plan): buscador, botones de acción (primary/dashed/data), cabecera de detalle, modal de nueva compra, recibo y adjuntos, y demás componentes `garantias/`.
- Añadir soporte de icono opcional (prop `icon`) a los botones compartidos `PrimaryButton`, `DashedButton` y `DataButton`.

**Out of scope (para futuras specs):**

- Rediseño de la paleta de colores, tipografías o espaciados (`garantias-theme.ts`).
- Animaciones de iconos (transiciones al cambiar de pestaña, micro-interacciones).
- Modo oscuro de los iconos más allá de respetar el color que ya reciben del tema.
- Sustituir los puntos de color `●` de las leyendas de estado por iconos (se mantienen como indicador de color).
- Iconos de categorías por tipo de producto (reemplazar el `categoryCode` de `PurchaseRow` por iconos) — merece su propia spec.
- Iconos de marca / ilustración del splash (`animated-icon.tsx`, logo Expo).

---

## Data model

Esta feature no introduce estructuras de datos de dominio ni de persistencia. Solo añade un contrato de presentación: el componente `<Icon/>`.

```tsx
// src/shared/presentation/components/garantias/icon.tsx
import { Ionicons } from '@expo/vector-icons';

type IconProps = {
  name: React.ComponentProps<typeof Ionicons>['name'];
  size?: number;   // por defecto 20
  color?: string;  // por defecto Palette.ink
};
```

Mapa de iconos previsto (nombres Ionicons, ajustables durante la implementación si no existe el nombre exacto):

| Lugar | Icono activo / principal | Icono inactivo |
| --- | --- | --- |
| Pestaña Resumen | `grid` | `grid-outline` |
| Pestaña Compras | `receipt` | `receipt-outline` |
| Pestaña Ajustes | `settings` | `settings-outline` |
| FAB nueva compra | `add` | — |
| Buscador (`compras`) | `search-outline` | — |
| Limpiar filtros | `close-circle-outline` | — |
| Volver (detalle) | `chevron-back` | — |
| Eliminar (detalle) | `trash-outline` | — |
| Cerrar modal (`nueva-compra`) | `close` | — |
| Collapsible | `chevron-forward` | — |
| Exportar PDF (primary) | `document-text-outline` | — |
| Adjuntar foto (dashed) | `camera-outline` | — |
| Crear respaldo (data) | `cloud-upload-outline` | — |
| Restaurar respaldo (data) | `cloud-download-outline` | — |
| Restaurar ejemplo (data) | `refresh-outline` | — |

---

## Implementation plan

Cada paso deja la app compilando y ejecutable.

1. **Instalar y verificar la librería.** Ejecutar `npx @expo/agent-cli install @expo/vector-icons` (resuelve la versión del SDK) y confirmar con `npx @expo/agent-cli typecheck`. Sin cambios de UI todavía.
2. **Crear el componente `<Icon/>`** en `src/shared/presentation/components/garantias/icon.tsx` envolviendo `Ionicons` con props `name`/`size`/`color` y valores por defecto (`size=20`, `color=Palette.ink`). No se consume aún.
3. **Rehacer el navbar** en `src/app/(tabs)/_layout.tsx`: sustituir el map `TABS` de glyphs por nombres de icono Ionicons, renderizar `<Icon/>` en lugar del `Text` del glyph, eliminar el `Text` de la etiqueta, mantener `accessibilityLabel` por pestaña, y cambiar el `+` del FAB por `<Icon name="add"/>`. Ajustar estilos (quitar `tabLabel`, centrar el icono).
4. **Migrar `collapsible.tsx`** de `SymbolView` (`expo-symbols`) a `<Icon name="chevron-forward"/>` conservando la rotación según `isOpen`. Quitar el import de `expo-symbols`.
5. **Eliminar la dependencia `expo-symbols`** de `package.json` (ya sin usos) y ejecutar `npx @expo/agent-cli install --fix` para sincronizar. Verificar con typecheck que no queda ningún import de `expo-symbols`.
6. **Añadir prop `icon` opcional** a `PrimaryButton`, `DashedButton` y `DataButton` (icono a la izquierda de la etiqueta) sin romper los usos actuales.
7. **Buscador de `compras.tsx`:** reemplazar el icono de lupa dibujado con `View` (`magnifier`/`magnifierGlass`/`magnifierHandle`) por `<Icon name="search-outline"/>` y, en "Limpiar filtros", añadir el icono correspondiente.
8. **Cabecera de `producto/[id].tsx`:** reemplazar el chevron de texto `‹` por `<Icon name="chevron-back"/>` en "Volver" y añadir `<Icon name="trash-outline"/>` a "Eliminar". Usar la prop `icon` en el `PrimaryButton` "Exportar PDF" y en el `DashedButton` "Adjuntar foto".
9. **`ajustes.tsx` + `data-button.tsx`:** pasar los iconos de `cloud-upload-outline` / `cloud-download-outline` / `refresh-outline` a los tres `DataButton`.
10. **Modal `nueva-compra.tsx`:** reemplazar el `✕` de cierre por `<Icon name="close"/>` y añadir iconos a los pasos del asistente (fuente/cámara/galería) donde el prototipo lo justifique.
11. **Barrido de los componentes `garantias/` restantes** (`chip.tsx`, `status-badge.tsx`, `segmented.tsx`, `toast.tsx`, `bottom-sheet.tsx`, `hint-row.tsx`) y de las tarjetas de dominio (`warranty-timeline-card.tsx`, `warranty-reminders-card.tsx`, `claim-pdf-sheet.tsx`, `extend-warranty-sheet.tsx`, `purchase-row.tsx`): añadir iconos solo donde aporten claridad, usando siempre `<Icon/>`.
12. **Cierre:** ejecutar `npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint` y `npx @expo/agent-cli smoke` (iOS o Android) para confirmar que la app arranca; revisar el screenshot del navbar sin texto.

---

## Acceptance criteria

- [x] `@expo/vector-icons` está instalado y `src/shared/presentation/components/garantias/icon.tsx` exporta un componente `<Icon/>` que envuelve `Ionicons`.
- [x] El navbar muestra tres iconos **sin ninguna etiqueta de texto** (no aparecen "Resumen", "Compras" ni "Ajustes").
- [x] Cada pestaña del navbar conserva un `accessibilityLabel` con su nombre.
- [x] El FAB inferior muestra un icono `add` en lugar del carácter `+`.
- [x] La pestaña activa se distingue de las inactivas (icono filled/color vs outline).
- [x] No queda ningún `import` de `expo-symbols` en el código y la dependencia no está en `package.json`.
- [x] El buscador de Compras usa un icono de lupa real (no hay `View` dibujando la lupa).
- [x] La cabecera de detalle usa iconos para "Volver" y "Eliminar" (sin los caracteres `‹`).
- [x] El modal de nueva compra cierra con un icono (sin el carácter `✕`).
- [x] `PrimaryButton`, `DashedButton` y `DataButton` aceptan una prop `icon` opcional y la renderizan.
- [x] Los puntos `●` de las leyendas de estado en Resumen siguen siendo puntos de color.
- [x] `npx @expo/agent-cli typecheck` y `npx @expo/agent-cli lint` pasan sin errores.
- [~] `npx @expo/agent-cli smoke`: el bundle compila sin errores; el arranque en dispositivo quedó bloqueado por falta de `adb`/Android SDK en el entorno. Verificado en su lugar en web (`react-native-web`) con 0 errores de consola y revisión visual del navbar, buscador y detalle.

---

## Decisions

- **Sí:** `@expo/vector-icons` (Ionicons) como librería única. Consistente en iOS, Android y web (la app corre en `react-native-web`); los glyphs Unicode no lo eran.
- **No:** seguir con `expo-symbols`. SF Symbols es iOS-céntrico y en web/Android depende de fallback; mantener dos librerías es deuda innecesaria.
- **No:** set de SVGs propios. Máximo control pero coste alto de dibujar/portar cada icono; innecesario para esta app.
- **Sí:** componente central `<Icon/>`. Un único punto para tamaño/color/familia; permite cambiar de librería en el futuro tocando un solo archivo.
- **Sí:** navbar solo iconos. Es lo pedido; libera espacio en la píldora flotante. Se preserva accesibilidad con `accessibilityLabel`.
- **No:** reemplazar los `●` de las leyendas por iconos. Son indicadores de color legibles; un icono añadiría ruido sin aportar claridad.
- **No:** iconos de categoría en `PurchaseRow`. Cambia el significado del `categoryCode` actual; va en su propia spec.

---

## Risks

| Riesgo | Mitigación |
| --- | --- |
| Un nombre de icono Ionicons previsto no existe | El mapa de la sección Data model es orientativo; durante la implementación se valida contra el catálogo de Ionicons y se elige el nombre válido más cercano. |
| Quitar las etiquetas del navbar reduce la claridad para usuarios nuevos | Se eligen iconos reconocibles (grid/receipt/settings) y se mantiene `accessibilityLabel` para lectores de pantalla. |
| `@expo/vector-icons` ya venga como dependencia transitiva y el install no cambie nada | Aceptable: el paso 1 solo garantiza una versión compatible; la verificación real es que `<Icon/>` compile y renderice. |

---

## What is **not** in this spec

- Rediseño de tema (colores, tipografías, espaciados).
- Animaciones o transiciones de iconos.
- Sustituir los puntos de color `●` por iconos de estado.
- Iconos de categoría por tipo de producto en las filas de compra.
- Iconografía de marca / splash.

Cada uno de esos, si se aborda, va en su propia spec.
