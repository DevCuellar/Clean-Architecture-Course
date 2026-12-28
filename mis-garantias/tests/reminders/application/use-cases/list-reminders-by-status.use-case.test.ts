// Tests del caso de uso ListRemindersByStatusUseCase: devuelve solo los recordatorios en el estado pedido.
// Usa el repositorio SQLite real sembrado con entidades construidas directamente en estados distintos.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListRemindersByStatusUseCase } from "../../../../src/reminders/application/use-cases/list-reminders-by-status.use-case.ts";
import { SqliteReminderRepository } from "../../../../src/reminders/infraestructure/repositories/sqlite.reminder-repository.ts";
import { Reminder, type ReminderStatus } from "../../../../src/reminders/domain/entities/reminder.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteReminderRepository;
let useCase: ListRemindersByStatusUseCase;

beforeEach(async () => {
    repository = new SqliteReminderRepository(await createTestDatabase());
    useCase = new ListRemindersByStatusUseCase({ repository });
});

function seed(id: string, status: ReminderStatus): Promise<void> {
    return repository.save(Reminder.create({ warrantyId: 'war-1', offsetDays: 30, warrantyEndDate: '2028-01-15', status }, id, '2026-02-01'));
}

describe('ListRemindersByStatusUseCase', () => {

    test('devuelve solo los recordatorios en el estado indicado', async () => {
        await seed('rem-1', 'scheduled');
        await seed('rem-2', 'sent');

        const reminders = await useCase.execute('sent');

        expect(reminders.map(r => r.id)).toEqual(['rem-2']);
    });

});
