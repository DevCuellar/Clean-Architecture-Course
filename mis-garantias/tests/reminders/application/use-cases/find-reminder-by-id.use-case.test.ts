// Tests del caso de uso FindReminderByIdUseCase: devuelve el recordatorio cuando existe y lanza NotFoundError
// cuando no. Usa el repositorio SQLite real sembrado con una entidad construida directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { FindReminderByIdUseCase } from "../../../../src/reminders/application/use-cases/find-reminder-by-id.use-case.ts";
import { SqliteReminderRepository } from "../../../../src/reminders/infraestructure/repositories/sqlite.reminder-repository.ts";
import { Reminder } from "../../../../src/reminders/domain/entities/reminder.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteReminderRepository;
let useCase: FindReminderByIdUseCase;

beforeEach(async () => {
    repository = new SqliteReminderRepository(await createTestDatabase());
    useCase = new FindReminderByIdUseCase({ repository });
});

describe('FindReminderByIdUseCase', () => {

    test('devuelve el recordatorio cuando existe', async () => {
        const reminder = Reminder.create({ warrantyId: 'war-1', offsetDays: 30, warrantyEndDate: '2028-01-15' }, 'rem-1', '2026-02-01');
        await repository.save(reminder);

        expect(await useCase.execute('rem-1')).toEqual(reminder);
    });

    test('lanza NotFoundError cuando el recordatorio no existe', async () => {
        await expect(useCase.execute('desconocido')).rejects.toThrow(NotFoundError);
    });

});
