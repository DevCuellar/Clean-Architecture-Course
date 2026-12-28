# categories/infraestructure/repositories

Implementación SQLite del contrato `CategoryRepository` (`sqlite.category-repository.ts`).

Recibe la conexión `SQLiteDatabase` por constructor (inversión de dependencias), usa el mapper para traducir
filas y resuelve `save` como upsert (`INSERT OR REPLACE`). Los casos de uso dependen de la interfaz del
dominio, nunca de esta clase concreta.
