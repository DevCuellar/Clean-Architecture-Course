// Caso de uso: recupera un recordatorio por su id y señala con NotFoundError cuando no existe. Reúne esa
// lectura y la comprobación de existencia en un solo lugar, sin conocer HTTP ni el almacenamiento concreto;
// sin él, cada adaptador repetiría la misma verificación.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { Reminder } from "../../domain/entities/reminder.entity.ts";
import type { ReminderRepository } from "../../domain/repositories/reminder.repository.ts";

export class FindReminderByIdUseCase {

    private readonly repository: ReminderRepository;

    constructor({ repository }: { repository: ReminderRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<Reminder> {
        const reminder = await this.repository.findById(id);

        if (!reminder) {
            throw new NotFoundError('Recordatorio no encontrado');
        }

        return reminder;
    }

}
