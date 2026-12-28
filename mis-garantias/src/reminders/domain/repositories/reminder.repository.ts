// Contrato del repositorio de Reminder: puerto de salida para persistir y recuperar recordatorios. El
// dominio lo define; la infraestructura lo implementa. Expone la consulta por garantía (base de cada aviso)
// y el listado por estado, útil para reprogramar o limpiar notificaciones.

import type { ReminderStatus, Reminder } from "../entities/reminder.entity.ts";

export interface ReminderRepository {
    // Inserta un recordatorio nuevo o actualiza el existente según su id.
    save(reminder: Reminder): Promise<void>;

    // Devuelve el recordatorio con ese id, o null si no existe.
    findById(id: string): Promise<Reminder | null>;

    // Recordatorios asociados a una garantía.
    findByWarrantyId(warrantyId: string): Promise<Reminder[]>;

    // Recordatorios en un estado concreto (programado, enviado, cancelado).
    findByStatus(status: ReminderStatus): Promise<Reminder[]>;

    // Elimina el recordatorio con ese id.
    delete(id: string): Promise<void>;
}
