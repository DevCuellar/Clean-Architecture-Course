// Caso de uso: borra un recordatorio tras comprobar que existe, señalando con NotFoundError cuando no. Reúne
// esa verificación y el borrado en un solo lugar, sin conocer HTTP ni el almacenamiento concreto; sin él,
// cada adaptador repetiría la misma comprobación antes de eliminar.

import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";
import type { ReminderRepository } from "../../domain/repositories/reminder.repository.ts";

export class DeleteReminderUseCase {

    private readonly repository: ReminderRepository;

    constructor({ repository }: { repository: ReminderRepository }) {
        this.repository = repository;
    }

    async execute(id: string): Promise<void> {
        const reminder = await this.repository.findById(id);
        if (!reminder) {
            throw new NotFoundError('Recordatorio no encontrado');
        }

        await this.repository.delete(id);
    }

}
