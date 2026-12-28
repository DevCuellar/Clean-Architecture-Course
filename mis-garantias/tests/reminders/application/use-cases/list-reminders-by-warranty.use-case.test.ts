// Tests del caso de uso ListRemindersByWarrantyUseCase: devuelve los recordatorios de una garantía y una
// lista vacía cuando ninguno coincide. Usa el repositorio SQLite real sembrado con entidades construidas
// directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListRemindersByWarrantyUseCase } from "../../../../src/reminders/application/use-cases/list-reminders-by-warranty.use-case.ts";
import { SqliteReminderRepository } from "../../../../src/reminders/infraestructure/repositories/sqlite.reminder-repository.ts";
import { Reminder } from "../../../../src/reminders/domain/entities/reminder.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteReminderRepository;
let useCase: ListRemindersByWarrantyUseCase;

beforeEach(async () => {
    repository = new SqliteReminderRepository(await createTestDatabase());
    useCase = new ListRemindersByWarrantyUseCase({ repository });
});

function seed(id: string, warrantyId: string): Promise<void> {
    return repository.save(Reminder.create({ warrantyId, offsetDays: 30, warrantyEndDate: '2028-01-15' }, id, '2026-02-01'));
}

describe('ListRemindersByWarrantyUseCase', () => {

    test('devuelve solo los recordatorios de la garantía indicada', async () => {
        await seed('rem-1', 'war-1');
        await seed('rem-2', 'war-2');

        const reminders = await useCase.execute('war-1');

        expect(reminders.map(r => r.id)).toEqual(['rem-1']);
    });

    test('devuelve una lista vacía cuando ninguna coincide', async () => {
        await seed('rem-1', 'war-1');

        expect(await useCase.execute('war-9')).toEqual([]);
    });

});
