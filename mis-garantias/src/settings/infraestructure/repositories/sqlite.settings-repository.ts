// Implementación SQLite del contrato SettingsRepository: persiste y recupera la configuración singleton en la
// fila id = 1 de la tabla `settings` usando expo-sqlite. Recibe la conexión por constructor (inversión de
// dependencias) y traduce la fila con el mapper. Al no haber identidad, el acceso es por get()/save() enteros.

import type { SQLiteDatabase } from "expo-sqlite";
import type { Settings } from "../../domain/entities/settings.entity.ts";
import type { SettingsRepository } from "../../domain/repositories/settings.repository.ts";
import { toNamedParams } from "../../../shared/infraestructure/database/sqlite-mapping.ts";
import { SETTINGS_SINGLETON_ID, toDomain, toRow, type SettingsRow } from "../mappers/settings.mapper.ts";

export class SqliteSettingsRepository implements SettingsRepository {

    private readonly db: SQLiteDatabase;

    constructor(db: SQLiteDatabase) {
        this.db = db;
    }

    async get(): Promise<Settings | null> {
        const row = await this.db.getFirstAsync<SettingsRow>('SELECT * FROM settings WHERE id = ?', SETTINGS_SINGLETON_ID);
        return row ? toDomain(row) : null;
    }

    async save(settings: Settings): Promise<void> {
        await this.db.runAsync(
            `INSERT OR REPLACE INTO settings
                (id, currency, locale, reminder_offsets_days, notifications_enabled, theme, expiring_threshold_days)
             VALUES ($id, $currency, $locale, $reminder_offsets_days, $notifications_enabled, $theme, $expiring_threshold_days)`,
            toNamedParams(toRow(settings)),
        );
    }
}
