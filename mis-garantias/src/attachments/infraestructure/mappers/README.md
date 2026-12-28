# attachments/infraestructure/mappers

Traducción entre la fila de la tabla `attachments` (SQLite) y la entidad `Attachment` del dominio.

- `toDomain(row)`: reconstituye la entidad con `Attachment.fromPersistence` (sin revalidar MIME ni tamaño).
- `toRow(attachment)`: prepara la fila para persistir. El vínculo polimórfico viaja en `owner_type` + `owner_id`.

Aísla al repositorio del detalle de columnas (snake_case) y de las conversiones de tipo de SQLite.
