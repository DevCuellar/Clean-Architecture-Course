# reminders/infraestructure/mappers

Traducción entre la fila de la tabla `reminders` (SQLite) y la entidad `Reminder` del dominio.

- `toDomain(row)`: reconstituye la entidad con `Reminder.fromPersistence` (sin recalcular `fireAt`, que se
  guarda en la columna `fire_at`).
- `toRow(reminder)`: prepara la fila para persistir (`notificationId` opcional → NULL).

Aísla al repositorio del detalle de columnas (snake_case) y de las conversiones de tipo de SQLite.
