# clean-backend

Backend en TypeScript con Clean Architecture. Node >= 24 ejecuta TypeScript de forma nativa (no hay paso de build, `noEmit: true`). Sin framework HTTP por ahora.

## Comandos

- `npm test` — ejecuta la suite completa con Vitest.
- `npm run test:watch` — Vitest en modo watch.

## Estructura del file system

El código se organiza por **contexto de negocio** y, dentro de cada contexto, por **capa**:

```
src/
  shared/              # Código compartido entre contextos
    domain/
      errors/          # domain.errors.ts (ValidationError, ConflictError)
  users/               # Contexto de negocio
    domain/
      entities/        # user.entity.ts
      repositories/    # user.repository.ts (interfaces, solo contratos)
    application/
      use-cases/       # register-user.use-case.ts
    infraestructure/   # ⚠ se escribe "infraestructure" (convención del proyecto)
      repositories/    # in-memory.user-repository.ts (implementaciones)
    presentation/      # Adaptadores de entrada (HTTP); transforma errores de dominio en respuestas
tests/                 # Espeja la estructura de src/
  users/domain/entities/user.entity.test.ts
```

Convenciones obligatorias al crear archivos:

- **Nombres de archivo**: kebab-case con sufijo de tipo: `<nombre>.entity.ts`, `<nombre>.repository.ts`, `<nombre>.use-case.ts`, `<implementacion>.user-repository.ts`, `<nombre>.errors.ts`.
- **Cada carpeta nueva lleva un `README.md`** breve, en español, explicando qué contiene y por qué existe (mira los existentes como ejemplo).
- **Cada archivo fuente empieza con un comentario** en español de 2-3 líneas: qué es y por qué existe (qué problema habría sin él).
- **Tests** en `tests/` espejando la ruta de `src/`, con sufijo `.test.ts`.

## Reglas de dependencia (Clean Architecture)

La regla central: **las dependencias apuntan hacia adentro**. Nunca al revés.

- `domain` no depende de nada (solo de `shared/domain`). Sin Express, sin BBDD, sin librerías externas.
- `application` depende solo de `domain` (entidades e interfaces de repositorio). Jamás importa de `infraestructure` ni de `presentation`.
- `infraestructure` implementa los contratos definidos en `domain/repositories`.
- `presentation` recibe peticiones externas, invoca casos de uso y transforma los errores de dominio en respuestas.

### Inversión de dependencias — obligatoria en casos de uso y repositorios

- **Al crear un repositorio**: primero se define la interfaz en `domain/repositories/` (solo el contrato, sin tecnología); después la implementación en `infraestructure/repositories/` con `implements`.
- **Al crear un caso de uso**: recibe sus dependencias **por constructor, tipadas con la interfaz del dominio** (`UserRepository`), nunca con una clase concreta. Un caso de uso jamás hace `new InMemoryUserRepository()` ni conoce la tecnología de almacenamiento.
- La instanciación de implementaciones concretas ocurre fuera (composición en presentation / punto de entrada).

Ejemplo del patrón (ver `register-user.use-case.ts`):

```ts
export class RegisterUserUseCase {
    private readonly repository: UserRepository;  // interfaz, no implementación

    constructor(repository: UserRepository) {
        this.repository = repository;
    }
}
```

## Convenciones de código

- **Imports relativos con extensión `.ts`** (`allowImportingTsExtensions`): `import { User } from "../../domain/entities/user.entity.ts"`.
- **`import type`** para imports solo de tipos (`verbatimModuleSyntax` lo exige): `import type { UserRepository } from ...`.
- **`erasableSyntaxOnly` está activo**: prohibido usar enums, namespaces y parameter properties (`constructor(private readonly x)`). Declara el campo y asígnalo en el constructor, como en el ejemplo de arriba.
- **Entidades**: constructor `private`, factoría estática `create()` que valida y normaliza, campos `readonly` y `Object.freeze(this)` para inmutabilidad en ejecución. Validaciones fallan con `ValidationError`.
- **Errores de dominio** en `shared/domain/errors/domain.errors.ts`; mensajes de error en español. No usar librerías de terceros para errores.
- Clases en PascalCase con sufijo del tipo: `User`, `RegisterUserUseCase`, `InMemoryUserRepository`.

## Convenciones de tests

- Vitest con `describe` / `test` / `expect`; descripciones de los tests **en español**.
- `test.each([...])` para variantes del mismo caso.
- Para probar casos de uso, usar las implementaciones in-memory reales en lugar de mocks.
- Comparar errores con `expect(...).toThrow(new ConflictError('mensaje'))` o `rejects.toThrow(...)` en código async.
