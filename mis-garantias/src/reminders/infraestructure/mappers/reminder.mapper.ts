// Mapper de Reminder: traduce entre la fila de la tabla `reminders` y la entidad. fireAt es un campo derivado
// que sí se persiste (columna fire_at) y se restaura tal cual; notificationId viaja como NULL cuando no hay
// notificación programada. toDomain reconstituye vía fromPersistence (sin recalcular fireAt) y toRow prepara la fila.

import { Reminder, type ReminderStatus } from "../../domain/entities/reminder.entity.ts";
import { fromSqlText, toSqlText } from "../../../shared/infraestructure/database/sqlite-mapping.ts";

export interface ReminderRow {
    id: string;
    warranty_id: string;
    offset_days: number;
    fire_at: string;
    notification_id: string | null;
    status: string;
    created_at: string;
}

export function toDomain(row: ReminderRow): Reminder {
    return Reminder.fromPersistence({
        id: row.id,
        warrantyId: row.warranty_id,
        offsetDays: row.offset_days,
        fireAt: row.fire_at,
        notificationId: fromSqlText(row.notification_id),
        status: row.status as ReminderStatus,
        createdAt: row.created_at,
    });
}

export function toRow(reminder: Reminder): ReminderRow {
    return {
        id: reminder.id,
        warranty_id: reminder.warrantyId,
        offset_days: reminder.offsetDays,
        fire_at: reminder.fireAt,
        notification_id: toSqlText(reminder.notificationId),
        status: reminder.status,
        created_at: reminder.createdAt,
    };
}
