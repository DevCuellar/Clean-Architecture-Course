---
name: clean-architecture
description: Andamia un feature/caso de uso completo (dominio → aplicación → infraestructura → presentación HTTP + tests + cableado en la composición) siguiendo las convenciones de Clean Architecture de este proyecto. Úsala cuando el usuario quiera crear un nuevo contexto de negocio, una entidad, un caso de uso o un endpoint.
---

# Clean Architecture — andamiaje de features

## Context

Esta skill genera un feature de punta a punta respetando la arquitectura de `clean-backend`:
código organizado por **contexto de negocio** y, dentro, por **capa** (`domain` → `application` →
`infraestructure` → `presentation`).

Regla central: **las dependencias apuntan hacia adentro, nunca al revés**. En concreto, la
**inversión de dependencias es obligatoria**: primero la interfaz del repositorio en `domain`,
después la implementación en `infraestructure`, y los casos de uso reciben la **interfaz** por
constructor — jamás instancian implementaciones concretas.

La fuente de verdad de las convenciones es `@AGENTS.md`. El resumen operativo para andamiar está
en `references/conventions.md`. Las plantillas fieles al estilo real del proyecto están en
`references/*.template.ts`.

## Gather

Antes de generar nada, asegúrate de tener (si falta, pregunta con `AskUserQuestion`):

1. **Contexto de negocio**: nombre en plural kebab-case (p. ej. `orders`). ¿Es un contexto nuevo o
   uno existente al que se añade un caso de uso?
2. **Entidad**: nombre en PascalCase (p. ej. `Order`) y sus **campos**: nombre, tipo, si se
   normaliza (trim/lowercase…), qué validación aplica y mensaje de error en español.
3. **Casos de uso** a crear: escritura (crear) y/o lectura (buscar por id, listar…).
4. **Capa HTTP**: incluida por defecto (controller + schema Zod + routes + cableado). Si el usuario
   dice que no, detente en `infraestructure` + tests.
5. **Clave del repositorio in-memory**: por qué campo se indexa el `Map` (p. ej. `id`, o `email`
   como en users).

## Order of creation (obligatorio)

Respeta este orden; garantiza que cada capa solo dependa de las interiores:

1. `src/<contexto>/domain/entities/<entidad>.entity.ts` — desde `entity.template.ts`.
2. `src/<contexto>/domain/repositories/<entidad>.repository.ts` — interfaz, solo contrato, desde
   `repository.template.ts`.
3. `src/<contexto>/infraestructure/repositories/in-memory.<entidad>-repository.ts` — `implements`
   la interfaz, desde `in-memory-repository.template.ts`.
4. `src/<contexto>/application/use-cases/<accion>.use-case.ts` — recibe la interfaz por
   constructor; nunca `new` de la implementación concreta. Usa `use-case-write.template.ts` (crear)
   o `use-case-read.template.ts` (buscar/listar).
5. Capa HTTP (si aplica):
   - `src/<contexto>/presentation/schemas/<accion>.schema.ts` — desde `schema.template.ts`.
   - `src/<contexto>/presentation/controllers/<accion>.controller.ts` — desde `controller.template.ts`.
   - `src/<contexto>/presentation/routes/<contexto>.routes.ts` — desde `routes.template.ts`.
6. Cablear en `src/app.composition.ts` siguiendo `composition.snippet.ts`: repositorios →
   servicios → casos de uso → controladores → `router.use('/<contexto>', create<Contexto>Router(...))`.
7. Tests en `tests/` **espejando** la ruta de `src/`, desde `entity.test.template.ts` y
   `use-case.test.template.ts`.
8. Un `README.md` breve en **cada carpeta nueva**, desde `readme.template.md`.

Al copiar una plantilla sustituye los placeholders de forma consistente:
`__Entity__`→`Order`, `__entity__`→`order`, `__context__`→`orders`, `__action__`→`create-order`.

## Rules (no negociables)

- **Comentario de cabecera en español** (2-3 líneas) en cada archivo fuente: qué es y por qué
  existe (qué problema habría sin él).
- **Imports relativos con extensión `.ts`** (`allowImportingTsExtensions`).
- **`import type`** para imports solo de tipos (`verbatimModuleSyntax` lo exige).
- **Prohibido** enums, namespaces y parameter properties (`erasableSyntaxOnly`): declara el campo
  `private readonly` y asígnalo en el constructor.
- **Entidades**: constructor `private`, factoría estática `create(input, id)` que valida y
  normaliza, campos `readonly` y `Object.freeze(this)`. Las validaciones fallan con `ValidationError`.
- **Errores de dominio** solo desde `src/shared/domain/errors/domain.errors.ts`
  (`ValidationError`, `ConflictError`, `NotFoundError`). Si hace falta uno nuevo, añádelo allí como
  `class X extends Error {}`; nunca uses librerías de terceros para errores.
- La carpeta se escribe **`infraestructure`** (convención del proyecto, con la "e" extra).
- Clases en **PascalCase con sufijo de tipo**: `Order`, `CreateOrderUseCase`,
  `InMemoryOrderRepository`, `CreateOrderController`.
- Mensajes de error y descripciones de tests **en español**.

## Verify

1. Ejecuta `npm test` y confirma que toda la suite (incluidos los tests generados) pasa.
2. No hay paso de build: `noEmit: true` y Node ≥24 ejecuta TypeScript de forma nativa. Para
   comprobar el arranque real puedes usar `npm run dev`.
3. Repasa la checklist de `references/conventions.md` antes de dar por terminado el feature.
