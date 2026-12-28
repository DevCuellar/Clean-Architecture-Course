# Shared domain:

Tipos y reglas de dominio que comparten varios contextos y no pertenecen a uno solo. Existe para no
duplicar los value objects (fechas, moneda, importes) ni los errores de negocio en cada módulo.

- `errors/`: errores de dominio (`ValidationError`, `NotFoundError`, `ConflictError`).
- `value-objects/`: `IsoDate` (fechas ISO + aritmética pura), `CurrencyCode` y `Money`.
