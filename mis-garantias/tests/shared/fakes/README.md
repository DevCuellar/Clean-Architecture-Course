# tests/shared/fakes

Dobles de test deterministas de los servicios de `shared/domain/services`. No son mocks de comportamiento:
son implementaciones reales y sencillas que sustituyen a las de infraestructura para que los tests de
casos de uso sean reproducibles (misma fecha, mismos ids en cada ejecución).

- `fixed-clock.ts` — `Clock` que siempre devuelve una fecha fija.
- `sequential-id-generator.ts` — `IdGenerator` que emite ids incrementales (`id-1`, `id-2`…).
