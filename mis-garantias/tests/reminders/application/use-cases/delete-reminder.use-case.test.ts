// Tests del caso de uso DeleteReminderUseCase: borra un recordatorio existente y lanza NotFoundError cuando
// no existe. Usa el repositorio SQLite real sembrado con una entidad construida directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { DeleteReminderUseCase } from "../../../../src/reminders/application/use-cases/delete-reminder.use-case.ts";
import { SqliteReminderRepository } from "../../../../src/reminders/infraestructure/repositories/sqlite.reminder-repository.ts";
import { Reminder } from "../../../../src/reminders/domain/entities/reminder.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteReminderRepository;
let useCase: DeleteReminderUseCase;

beforeEach(async () => {
    repository = new SqliteReminderRepository(await createTestDatabase());
    useCase = new DeleteReminderUseCase({ repository });
});

describe('DeleteReminderUseCase', () => {

    test('borra el recordatorio cuando existe', async () => {
        const reminder = Reminder.create({ warrantyId: 'war-1', offsetDays: 30, warrantyEndDate: '2028-01-15' }, 'rem-1', '2026-02-01');
        await repository.save(reminder);

        await useCase.execute('rem-1');

        expect(await repository.findById('rem-1')).toBeNull();
    });

    test('lanza NotFoundError cuando el recordatorio no existe', async () => {
        await expect(useCase.execute('desconocido')).rejects.toThrow(NotFoundError);
    });

});
