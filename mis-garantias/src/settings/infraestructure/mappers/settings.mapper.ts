// Mapper de Settings: traduce entre la fila singleton de la tabla `settings` (id fijo = 1) y la entidad. La
// lista de desfases de recordatorio se guarda serializada como JSON en una columna TEXT y aquí se parsea.
// toDomain reconstituye vía fromPersistence (sin revalidar) y toRow prepara la fila para persistir.

import { Settings, type Theme } from "../../domain/entities/settings.entity.ts";
import type { CurrencyCode } from "../../../shared/domain/value-objects/currency-code.ts";
import { fromSqlBoolean, toSqlBoolean } from "../../../shared/infraestructure/database/sqlite-mapping.ts";

// La configuración es un singleton: siempre ocupa la fila con id = 1.
export const SETTINGS_SINGLETON_ID = 1;

export interface SettingsRow {
    id: number;
    currency: string;
    locale: string;
    reminder_offsets_days: string;
    notifications_enabled: number;
    theme: string;
    expiring_threshold_days: number;
}

export function toDomain(row: SettingsRow): Settings {
    return Settings.fromPersistence({
        currency: row.currency as CurrencyCode,
        locale: row.locale,
        reminderOffsetsDays: JSON.parse(row.reminder_offsets_days) as number[],
        notificationsEnabled: fromSqlBoolean(row.notifications_enabled),
        theme: row.theme as Theme,
        expiringThresholdDays: row.expiring_threshold_days,
    });
}

export function toRow(settings: Settings): SettingsRow {
    return {
        id: SETTINGS_SINGLETON_ID,
        currency: settings.currency,
        locale: settings.locale,
        reminder_offsets_days: JSON.stringify([...settings.reminderOffsetsDays]),
        notifications_enabled: toSqlBoolean(settings.notificationsEnabled),
        theme: settings.theme,
        expiring_threshold_days: settings.expiringThresholdDays,
    };
}
