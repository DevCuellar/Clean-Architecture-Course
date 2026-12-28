// Caso de uso: devuelve los recordatorios asociados a una garantía. Reúne esa lectura en un único lugar, sin
// conocer HTTP ni el almacenamiento concreto, para que la pantalla de detalle de garantía no hable
// directamente con el repositorio.

import type { Reminder } from "../../domain/entities/reminder.entity.ts";
import type { ReminderRepository } from "../../domain/repositories/reminder.repository.ts";

export class ListRemindersByWarrantyUseCase {

    private readonly repository: ReminderRepository;

    constructor({ repository }: { repository: ReminderRepository }) {
        this.repository = repository;
    }

    async execute(warrantyId: string): Promise<Reminder[]> {
        return this.repository.findByWarrantyId(warrantyId);
    }

}
