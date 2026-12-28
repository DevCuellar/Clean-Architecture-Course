# claims/infraestructure/mappers

Traducción entre la fila de la tabla `claims` (SQLite) y la entidad `Claim` del dominio.

- `toDomain(row)`: reconstituye la entidad con `Claim.fromPersistence` (sin revalidar la vigencia ni el estado).
- `toRow(claim)`: prepara la fila para persistir (ticket y datos de resolución opcionales → NULL).

Aísla al repositorio del detalle de columnas (snake_case) y de las conversiones de tipo de SQLite.
