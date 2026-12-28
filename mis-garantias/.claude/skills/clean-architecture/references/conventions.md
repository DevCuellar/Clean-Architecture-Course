# Convenciones — checklist operativo

> Fuente de verdad: `AGENTS.md` (raíz del proyecto). Este archivo es un resumen para andamiar.

## Reglas de dependencia (las dependencias apuntan hacia adentro)

- `domain` no depende de nada salvo `shared/domain`. Sin Express, sin BBDD, sin librerías externas.
- `application` depende solo de `domain` (entidades e interfaces de repositorio). Nunca importa de
  `infraestructure` ni de `presentation`.
- `infraestructure` implementa los contratos de `domain/repositories` (`implements`).
- `presentation` recibe peticiones, invoca casos de uso y traduce errores de dominio a respuestas.
- **Inversión de dependencias obligatoria**: interfaz de repo en `domain` primero, impl en
  `infraestructure` después; los casos de uso reciben la **interfaz** por constructor, nunca una
  clase concreta ni hacen `new InMemoryXRepository()`.

## Estructura y nombres de archivo (kebab-case + sufijo de tipo)

- Entidad: `<entidad>.entity.ts`
- Interfaz de repo: `<entidad>.repository.ts`  ·  Impl: `in-memory.<entidad>-repository.ts`
- Caso de uso: `<accion>.use-case.ts`  ·  Controller: `<accion>.controller.ts`
- Schema: `<accion>.schema.ts`  ·  Routes: `<contexto>.routes.ts`
- Tests en `tests/` **espejando** la ruta de `src/`, con sufijo `.test.ts`.
- La carpeta se escribe **`infraestructure`** (con la "e" extra — convención del proyecto).
- Cada carpeta nueva lleva un `README.md` breve en español (qué contiene y por qué).
- Cada archivo fuente empieza con un comentario en español de 2-3 líneas (qué es y por qué existe).

## Reglas de TypeScript (tsconfig)

- `allowImportingTsExtensions`: imports relativos **con extensión `.ts`**.
- `verbatimModuleSyntax`: usa **`import type`** para imports solo de tipos.
- `erasableSyntaxOnly`: **prohibido** enums, namespaces y parameter properties
  (`constructor(private readonly x)`). Declara el campo `private readonly` y asígnalo en el cuerpo.
- `noEmit`: no hay build; Node ≥24 ejecuta TypeScript nativo.

## Entidades

- Constructor `private` + factoría estática `create(input, id)` que **valida y normaliza**.
- Campos `readonly` declarados explícitamente + `Object.freeze(this)` al final del constructor.
- Las validaciones fallan con `ValidationError`. Valores cerrados con tupla `as const` (no enum).

## Errores de dominio

- Solo en `src/shared/domain/errors/domain.errors.ts`: `ValidationError`, `ConflictError`,
  `NotFoundError` (cada uno `class X extends Error {}`). Añade allí si falta uno nuevo.
- Nunca librerías de terceros. Mensajes en español. `presentation` los traduce a códigos HTTP
  (400 validación, 404 no encontrado, 409 conflicto).

## Tests

- Vitest con `describe` / `test` / `expect`; descripciones **en español**.
- `test.each([...])` para variantes del mismo caso.
- Para casos de uso: usa las implementaciones **in-memory reales**, no mocks.
- Errores: `expect(...).toThrow(new ConflictError('mensaje'))` o `rejects.toThrow(...)` en async.
- Inmutabilidad: `expect(Reflect.set(obj, 'campo', valor)).toBe(false)`.

## Clases

- PascalCase con sufijo de tipo: `Order`, `CreateOrderUseCase`, `InMemoryOrderRepository`,
  `CreateOrderController`.
