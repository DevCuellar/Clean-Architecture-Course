# settings/infraestructure/repositories

Implementación SQLite del contrato `SettingsRepository` (`sqlite.settings-repository.ts`).

Recibe la conexión `SQLiteDatabase` por constructor (inversión de dependencias) y usa el mapper para traducir
la fila singleton (`id = 1`). Al no haber identidad, expone `get()` y `save()` sobre la configuración entera
(upsert con `INSERT OR REPLACE`). Los casos de uso dependen de la interfaz del dominio, nunca de esta clase.
