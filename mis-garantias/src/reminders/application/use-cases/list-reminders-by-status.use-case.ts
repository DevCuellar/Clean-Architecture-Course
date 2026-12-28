// Caso de uso: devuelve los recordatorios en un estado concreto (programado, enviado, cancelado). Reúne esa
// lectura en un único lugar, sin conocer HTTP ni el almacenamiento concreto, útil para reprogramar o limpiar
// notificaciones sin que el llamador hable directamente con el repositorio.

import type { Reminder, ReminderStatus } from "../../domain/entities/reminder.entity.ts";
import type { ReminderRepository } from "../../domain/repositories/reminder.repository.ts";

export class ListRemindersByStatusUseCase {

    private readonly repository: ReminderRepository;

    constructor({ repository }: { repository: ReminderRepository }) {
        this.repository = repository;
    }

    async execute(status: ReminderStatus): Promise<Reminder[]> {
        return this.repository.findByStatus(status);
    }

}
