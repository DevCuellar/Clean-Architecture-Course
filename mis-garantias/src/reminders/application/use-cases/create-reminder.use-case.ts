// Caso de uso: crea un recordatorio nuevo. No recibe la fecha de fin de la garantía del llamador: busca la
// garantía por su id y usa su endDate como base para calcular fireAt. Coordina la generación del id y de la
// fecha actual, delega la validación en la entidad Reminder y lo persiste; sin él, cada adaptador lo repetiría.

import { Reminder, type CreateReminderData } from "../../domain/entities/reminder.entity.ts";
import type { ReminderRepository } from "../../domain/repositories/reminder.repository.ts";
import type { WarrantyRepository } from "../../../warranties/domain/repositories/warranty.repository.ts";
import type { IdGenerator } from "../../../shared/domain/services/id-generator.ts";
import type { Clock } from "../../../shared/domain/services/clock.ts";
import { NotFoundError } from "../../../shared/domain/errors/domain.errors.ts";

// Entrada del caso de uso: igual que CreateReminderData pero sin warrantyEndDate, que se deriva de la garantía.
export type CreateReminderInput = Omit<CreateReminderData, 'warrantyEndDate'>;

export class CreateReminderUseCase {

    // Dependencias tipadas con la INTERFAZ del dominio, nunca con una implementación concreta.
    private readonly reminders: ReminderRepository;
    private readonly warranties: WarrantyRepository;
    private readonly idGenerator: IdGenerator;
    private readonly clock: Clock;

    constructor({ reminders, warranties, idGenerator, clock }: {
        reminders: ReminderRepository;
        warranties: WarrantyRepository;
        idGenerator: IdGenerator;
        clock: Clock;
    }) {
        this.reminders = reminders;
        this.warranties = warranties;
        this.idGenerator = idGenerator;
        this.clock = clock;
    }

    async execute(input: CreateReminderInput): Promise<Reminder> {
        const warranty = await this.warranties.findById(input.warrantyId);
        if (!warranty) {
            throw new NotFoundError('Garantía no encontrada');
        }

        const reminder = Reminder.create({ ...input, warrantyEndDate: warranty.endDate }, this.idGenerator.generate(), this.clock.today());

        await this.reminders.save(reminder);
        return reminder;
    }

}
