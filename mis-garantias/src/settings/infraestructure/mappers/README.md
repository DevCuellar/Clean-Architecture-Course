# settings/infraestructure/mappers

Traducción entre la fila singleton de la tabla `settings` (SQLite, `id = 1`) y la entidad `Settings`.

- `toDomain(row)`: reconstituye la entidad con `Settings.fromPersistence` (sin revalidar); parsea la lista
  `reminderOffsetsDays` desde la columna TEXT con JSON.
- `toRow(settings)`: serializa esa lista a JSON y fija `id = 1`.

Aísla al repositorio del detalle de columnas (snake_case) y de las conversiones de tipo de SQLite.
