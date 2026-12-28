# SPEC 02 — Cargar el recibo desde la galería

> **Status:** Implementado
> **Depends on:** SPEC 01
> **Date:** 2026-12-28
> **Objective:** Reemplazar la galería simulada del asistente de nueva compra por el selector real de imágenes del sistema (expo-image-picker), copiar la imagen elegida a almacenamiento permanente y persistirla como `Attachment` (kind `receipt`) del producto al guardar.

---

## Section 1 — Por qué existe esta spec

Hoy el paso "Galería" del asistente de nueva compra (`src/app/nueva-compra.tsx`) es una farsa visual:

- `GalleryStep` dibuja una rejilla de celdas de color (`colors[]`) que no son fotos reales.
- Al pulsar cualquier celda se salta al OCR simulado (`MOCK_RECEIPT`), sin que exista ninguna imagen de verdad.
- `save()` crea tienda, producto y garantía, pero **nunca crea un `Attachment`**: el campo `form.receipt` se pone en `true` y se ignora. Por eso el detalle (`producto/[id].tsx`) siempre muestra "Sin recibo".

El dominio ya está listo para recibir la imagen: existe la entidad `Attachment` (valida MIME imagen/PDF y tamaño ≤ 10 MB), el `CreateAttachmentUseCase` (comprueba integridad referencial con el producto) y el hook `useCreateAttachment`. Falta solo la capa de presentación que elige la foto real, la copia a un sitio permanente y la guarda como adjunto.

Esta spec cierra el flujo de la galería de punta a punta, sin tocar la cámara (sigue simulada).

---

## Scope

**In:**

- Añadir `expo-image-picker` y `expo-file-system` con `@expo/agent-cli` (resuelve la versión del SDK) y registrar el plugin de `expo-image-picker` en `app.json` con los textos de permiso.
- Hacer que el botón **"Galería"** de `SourceStep` lance el selector real del sistema (`ImagePicker.launchImageLibraryAsync`) en lugar de navegar a la rejilla simulada.
- Eliminar el `GalleryStep` simulado (rejilla de colores) y el paso `'galeria'` del asistente; el selector del SO es un overlay, no una pantalla propia.
- Crear un helper de presentación `src/attachments/presentation/lib/pick-receipt-image.ts` que: pida permiso, abra el selector, copie el archivo elegido a almacenamiento permanente (en nativo) y devuelva los datos del adjunto (`fileUri`, `fileName`, `mimeType`, `sizeBytes`).
- Ampliar `new-purchase-store` para guardar la imagen elegida (`receiptUri`, `receiptName`, `receiptMime`, `receiptSize`) además del `receipt: boolean` actual.
- Tras elegir una imagen, **mantener** el paso `'leyendo'` (OCR simulado con `MOCK_RECEIPT`) mostrando que hay un recibo, y seguir al formulario como hoy.
- En `save()`, después de crear el producto, crear un `Attachment` (`ownerType: 'product'`, `kind: 'receipt'`) con los datos de la imagen elegida, usando `useCreateAttachment`.
- Soportar **web** (react-native-web) y **nativo** (iOS/Android).
- Manejar los casos degradados: permiso denegado, selección cancelada y archivo no válido (MIME/tamaño), con `toast`.

**Out of scope (para futuras specs):**

- La **cámara** (`CameraStep`): sigue siendo simulada; no se integra `expo-camera`.
- OCR real: la "lectura" del recibo sigue rellenando los campos con `MOCK_RECEIPT`.
- El botón **"Sin recibo · Adjuntar foto"** del detalle (`producto/[id].tsx`): sigue mostrando el `flash` de "no disponible en esta demo". Va en su propia spec.
- Adjuntar **PDF** o varios recibos: solo una imagen por compra.
- Recortar, rotar o editar la imagen elegida.
- Visor a pantalla completa del recibo en el detalle (hoy se muestra una miniatura; no se amplía).

---

## Data model

Esta feature **no introduce estructuras de dominio nuevas**: reutiliza la entidad `Attachment` de SPEC previas (`src/attachments/domain/entities/attachment.entity.ts`).

Cambia un contrato de presentación (el store del asistente) y añade un tipo de retorno del helper.

```ts
// src/products/presentation/stores/new-purchase-store.ts — campos añadidos a NewPurchaseForm
interface NewPurchaseForm {
  // …campos actuales…
  receipt: boolean;        // ya existía: marca que hay recibo
  receiptUri?: string;     // ruta permanente (nativo) o URI del picker (web)
  receiptName?: string;    // nombre de archivo, ej. "recibo.jpg"
  receiptMime?: string;    // ej. "image/jpeg"
  receiptSize?: number;    // bytes, entero > 0
}
```

```ts
// src/attachments/presentation/lib/pick-receipt-image.ts — tipo de retorno
type PickedReceipt =
  | { status: 'picked'; fileUri: string; fileName: string; mimeType: string; sizeBytes: number }
  | { status: 'cancelled' }
  | { status: 'denied' };
```

Al guardar, esos campos se traducen a `CreateAttachmentData`:

| Campo `CreateAttachmentData` | Origen |
| --- | --- |
| `ownerType` | `'product'` (fijo) |
| `ownerId` | `product.id` del producto recién creado |
| `kind` | `'receipt'` (fijo) |
| `fileUri` | `form.receiptUri` |
| `fileName` | `form.receiptName` |
| `mimeType` | `form.receiptMime` |
| `sizeBytes` | `form.receiptSize` |

---

## Implementation plan

Cada paso deja la app compilando y ejecutable.

1. **Instalar dependencias.** `npx @expo/agent-cli install expo-image-picker expo-file-system` y verificar con `npx @expo/agent-cli typecheck`. Sin cambios de UI todavía.
2. **Registrar el plugin.** Añadir `expo-image-picker` al array `plugins` de `app.json` con `photosPermission` (texto iOS para acceder a la fototeca). Verificar que el config sigue siendo válido.
3. **Ampliar `new-purchase-store`.** Añadir `receiptUri`, `receiptName`, `receiptMime`, `receiptSize` a `NewPurchaseForm` y a `emptyForm()`. Sin consumirlos aún; el asistente sigue funcionando igual.
4. **Crear el helper `pick-receipt-image.ts`** en `src/attachments/presentation/lib/`: pedir permiso con `requestMediaLibraryPermissionsAsync`, abrir `launchImageLibraryAsync({ mediaTypes: 'images' })`, y devolver `PickedReceipt`. En nativo, copiar el archivo a `${FileSystem.documentDirectory}recibos/` con `copyAsync`; en web, devolver el URI del picker tal cual. Rellenar `sizeBytes`/`mimeType` desde el asset (o `getInfoAsync` si el asset no los trae). No se usa aún.
5. **Cablear "Galería" al helper.** En `nueva-compra.tsx`, cambiar `onGallery` de `SourceStep` para que llame al helper: si `status === 'picked'`, guardar los campos en el store (`setForm({ receipt: true, receiptUri, receiptName, receiptMime, receiptSize })`) y `setStep('leyendo')`; si `'cancelled'`, no hacer nada; si `'denied'`, `flash('Permite el acceso a tus fotos para adjuntar el recibo')`.
6. **Eliminar lo simulado.** Borrar el componente `GalleryStep` y su render `if (step === 'galeria')`, quitar `'galeria'` del tipo `NewPurchaseStep` y limpiar los estilos `galleryPad/galleryHead/galleryTitle/galleryGrid/galleryCell/galleryPhoto`. Verificar con typecheck que no quedan referencias.
7. **Persistir el adjunto en `save()`.** Tras `createProduct.mutateAsync`, si `form.receiptUri`, llamar a `createAttachment.mutateAsync({ ownerType: 'product', ownerId: product.id, kind: 'receipt', fileUri: form.receiptUri, fileName: form.receiptName, mimeType: form.receiptMime, sizeBytes: form.receiptSize })`. Usar `useCreateAttachment`. Si el adjunto falla, el `catch` existente muestra "No se pudo guardar la compra".
8. **Cierre.** `npx @expo/agent-cli typecheck`, `npx @expo/agent-cli lint` y verificación manual en web: elegir una imagen, ver que el flujo llega al formulario, guardar y comprobar que el detalle muestra el recibo (no "Sin recibo").

---

## Acceptance criteria

- [x] `expo-image-picker` y `expo-file-system` están en `package.json` y `expo-image-picker` está en `plugins` de `app.json` con texto de permiso.
- [x] Pulsar "Galería" en el asistente abre el selector de imágenes real del sistema (no la rejilla de colores).
- [x] El componente `GalleryStep` simulado y el paso `'galeria'` ya no existen en el código.
- [x] Elegir una imagen lleva al paso "Leyendo el recibo…" y de ahí al formulario con la marca "DETECTADO" (OCR simulado intacto).
- [x] Cancelar el selector deja al usuario en el paso "fuente" sin cambios.
- [x] Si el usuario deniega el permiso de fotos, aparece un toast explicándolo y no se rompe el flujo.
- [x] Al guardar la compra con imagen elegida se crea un `Attachment` con `ownerType: 'product'`, `kind: 'receipt'` y el `fileUri` de la imagen.
- [x] El detalle del producto (`producto/[id].tsx`) muestra la tarjeta de recibo (`hasReceipt` true) tras guardar una compra con foto.
- [x] En nativo, la imagen se copia a `${FileSystem.documentDirectory}recibos/` antes de guardarse en el adjunto.
- [x] Una imagen > 10 MB o de tipo no imagen no se guarda: la validación de `Attachment` lo rechaza y se muestra el toast de error.
- [x] `npx @expo/agent-cli typecheck` y `npx @expo/agent-cli lint` pasan sin errores.
- [x] El flujo funciona en web (react-native-web) y no rompe en nativo.

---

## Decisions

- **Sí:** `expo-image-picker` como selector. Es la librería oficial de Expo, funciona en iOS, Android y web, y ya hay precedente de usar `@expo/agent-cli` para instalar (SPEC 01).
- **Sí:** copiar la imagen a `documentDirectory` en nativo con `expo-file-system`. El URI que devuelve el picker en iOS apunta a caché y puede caducar; copiarlo garantiza que el recibo sobreviva entre sesiones.
- **No:** copiar en web. `expo-file-system` no expone `documentDirectory` útil en web; el URI del picker (data URI) se guarda directamente en el adjunto. Suficiente para la demo, que persiste en SQLite.
- **Sí:** reutilizar el `Attachment` y `CreateAttachmentUseCase` existentes. El dominio ya valida MIME y tamaño; no hace falta tocar dominio ni añadir casos de uso.
- **Sí:** mantener el OCR simulado tras elegir la imagen. Conserva el flujo del prototipo y el alcance se limita a "cargar desde galería", no a leer el recibo de verdad.
- **No:** mantener la rejilla simulada como fallback. Dos caminos (real + falso) para lo mismo es deuda; el selector real la sustituye por completo.
- **No:** incluir la cámara ni el "Adjuntar foto" del detalle. Cada uno tiene suficiente sustancia (permisos de cámara, flujo distinto) para su propia spec.
- **No:** soportar PDF o múltiples recibos ahora. El asistente de alta trabaja con una sola imagen; ampliar el tipo va en otra spec.

---

## Risks

| Riesgo | Mitigación |
| --- | --- |
| El asset del picker no trae `fileSize`/`mimeType` en algunas plataformas | El helper los completa con `FileSystem.getInfoAsync` y deriva el MIME de la extensión; si aun así falta el tamaño, se trata como error y se avisa con toast. |
| `expo-file-system` tiene API distinta/limitada en web | El helper ramifica por plataforma: copia solo en nativo; en web usa el URI del picker directamente. |
| Una imagen muy grande (foto de cámara de 12 MP) supera los 10 MB | La entidad `Attachment` ya rechaza > 10 MB; se captura y se muestra el toast de error en vez de romper. |
| Permiso de fototeca denegado en nativo | El helper devuelve `status: 'denied'` y la UI muestra un toast; el flujo no se interrumpe. |

---

## What is **not** in this spec

- La cámara (sigue simulada; sin `expo-camera`).
- OCR real del recibo (sigue usando `MOCK_RECEIPT`).
- El botón "Adjuntar foto" del detalle del producto.
- Adjuntar PDF o varios recibos por compra.
- Editar, recortar o ampliar la imagen del recibo.

Cada uno de esos, si se aborda, va en su propia spec.
