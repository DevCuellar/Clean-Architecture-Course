# attachments/infraestructure/repositories

Implementación SQLite del contrato `AttachmentRepository` (`sqlite.attachment-repository.ts`).

Recibe la conexión `SQLiteDatabase` por constructor (inversión de dependencias), usa el mapper para traducir
filas y resuelve `save` como upsert (`INSERT OR REPLACE`). La consulta principal es por dueño (`findByOwner`).
Los casos de uso dependen de la interfaz del dominio, nunca de esta clase concreta.
