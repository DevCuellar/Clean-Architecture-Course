# products/infraestructure/repositories

Implementación SQLite del contrato `ProductRepository` (`sqlite.product-repository.ts`).

Recibe la conexión `SQLiteDatabase` por constructor (inversión de dependencias), usa el mapper para traducir
filas y resuelve `save` como upsert (`INSERT OR REPLACE`). Expone las consultas por categoría y por tienda.
Los casos de uso dependen de la interfaz del dominio, nunca de esta clase concreta.
