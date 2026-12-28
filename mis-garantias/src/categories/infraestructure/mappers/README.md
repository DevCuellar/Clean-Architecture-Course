# categories/infraestructure/mappers

Traducción entre la fila de la tabla `categories` (SQLite) y la entidad `Category` del dominio.

- `toDomain(row)`: reconstituye la entidad con `Category.fromPersistence` (sin revalidar).
- `toRow(category)`: prepara la fila para persistir (booleano `isSystem` → 0/1).

Aísla al repositorio del detalle de columnas (snake_case) y de las conversiones de tipo de SQLite.
