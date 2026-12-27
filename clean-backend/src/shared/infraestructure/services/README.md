# shared/infraestructure/services

Implementaciones concretas de los puertos de `shared/domain/services/`, reutilizables por cualquier contexto.

- `crypto.id-generator.ts` — implementa `IdGenerator` con `randomUUID()` de `node:crypto` (UUID v4,
  sin dependencias de terceros).
