# stores/infraestructure/mappers

Traducción entre la fila de la tabla `stores` (SQLite) y la entidad `Store` del dominio.

- `toDomain(row)`: reconstituye la entidad con `Store.fromPersistence` (sin revalidar).
- `toRow(store)`: prepara la fila para persistir (contactos opcionales → NULL).

Aísla al repositorio del detalle de columnas (snake_case) y de las conversiones de tipo de SQLite.
