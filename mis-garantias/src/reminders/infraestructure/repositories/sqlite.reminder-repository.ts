// Implementación SQLite del contrato ReminderRepository: persiste y consulta recordatorios en la tabla
// `reminders` usando expo-sqlite. Recibe la conexión por constructor (inversión de dependencias), traduce filas
// con el mapper y deja al caso de uso ajeno a SQL. Sin ella, el dominio no tendría dónde guardar los recordatorios.

import type { SQLiteDatabase } from "expo-sqlite";
import type { Reminder, ReminderStatus } from "../../domain/entities/reminder.entity.ts";
import type { ReminderRepository } from "../../domain/repositories/reminder.repository.ts";
import { toNamedParams } from "../../../shared/infraestructure/database/sqlite-mapping.ts";
import { toDomain, toRow, type ReminderRow } from "../mappers/reminder.mapper.ts";

export class SqliteReminderRepository implements ReminderRepository {

    private readonly db: SQLiteDatabase;

    constructor(db: SQLiteDatabase) {
        this.db = db;
    }

    async save(reminder: Reminder): Promise<void> {
        await this.db.runAsync(
            `INSERT OR REPLACE INTO reminders
                (id, warranty_id, offset_days, fire_at, notification_id, status, created_at)
             VALUES ($id, $warranty_id, $offset_days, $fire_at, $notification_id, $status, $created_at)`,
            toNamedParams(toRow(reminder)),
        );
    }

    async findById(id: string): Promise<Reminder | null> {
        const row = await this.db.getFirstAsync<ReminderRow>('SELECT * FROM reminders WHERE id = ?', id);
        return row ? toDomain(row) : null;
    }

    async findByWarrantyId(warrantyId: string): Promise<Reminder[]> {
        const rows = await this.db.getAllAsync<ReminderRow>('SELECT * FROM reminders WHERE warranty_id = ? ORDER BY fire_at', warrantyId);
        return rows.map(toDomain);
    }

    async findByStatus(status: ReminderStatus): Promise<Reminder[]> {
        const rows = await this.db.getAllAsync<ReminderRow>('SELECT * FROM reminders WHERE status = ? ORDER BY fire_at', status);
        return rows.map(toDomain);
    }

    async delete(id: string): Promise<void> {
        await this.db.runAsync('DELETE FROM reminders WHERE id = ?', id);
    }
}
