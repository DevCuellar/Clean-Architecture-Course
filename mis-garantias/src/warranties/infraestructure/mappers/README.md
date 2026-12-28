# warranties/infraestructure/mappers

Traducción entre la fila de la tabla `warranties` (SQLite) y la entidad `Warranty` del dominio.

- `toDomain(row)`: reconstituye la entidad con `Warranty.fromPersistence` (sin recalcular `endDate`, que se
  guarda en la columna `end_date`).
- `toRow(warranty)`: prepara la fila para persistir (`isArchived` → 0/1, opcionales → NULL).

Aísla al repositorio del detalle de columnas (snake_case) y de las conversiones de tipo de SQLite.
