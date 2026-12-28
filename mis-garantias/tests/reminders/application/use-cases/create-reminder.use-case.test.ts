// Tests del caso de uso CreateReminderUseCase: comprueban la creación completa, que el id lo pone el
// IdGenerator y la fecha el Clock, que fireAt se calcula desde el endDate de la garantía (no del llamador),
// que el recordatorio queda persistido y que una garantía inexistente se rechaza sin tocar el repositorio.
// Usan los repositorios SQLite reales (sql.js) compartiendo base, y dobles deterministas de los servicios.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { CreateReminderUseCase } from "../../../../src/reminders/application/use-cases/create-reminder.use-case.ts";
import { SqliteReminderRepository } from "../../../../src/reminders/infraestructure/repositories/sqlite.reminder-repository.ts";
import { SqliteWarrantyRepository } from "../../../../src/warranties/infraestructure/repositories/sqlite.warranty-repository.ts";
import { Reminder } from "../../../../src/reminders/domain/entities/reminder.entity.ts";
import { Warranty } from "../../../../src/warranties/domain/entities/warranty.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";
import { FixedClock } from "../../../shared/fakes/fixed-clock.ts";
import { SequentialIdGenerator } from "../../../shared/fakes/sequential-id-generator.ts";

let reminderRepository: SqliteReminderRepository;
let warrantyRepository: SqliteWarrantyRepository;
let useCase: CreateReminderUseCase;

beforeEach(async () => {
    const db = await createTestDatabase();
    reminderRepository = new SqliteReminderRepository(db);
    warrantyRepository = new SqliteWarrantyRepository(db);
    useCase = new CreateReminderUseCase({ reminders: reminderRepository, warranties: warrantyRepository, idGenerator: new SequentialIdGenerator('rem'), clock: new FixedClock('2026-02-01') });

    await warrantyRepository.save(Warranty.create({
        productId: 'prod-1',
        type: 'manufacturer',
        provider: 'Bosch',
        startDate: '2026-01-15',
        durationMonths: 24,
        productPurchaseDate: '2026-01-15',
    }, 'war-1', '2026-01-15'));
});

describe('CreateReminderUseCase', () => {

    test('crea un recordatorio con el id del generador y fireAt calculado desde el fin de la garantía', async () => {
        const reminder = await useCase.execute({ warrantyId: 'war-1', offsetDays: 30 });

        expect(reminder).toBeInstanceOf(Reminder);
        expect(reminder.id).toBe('rem-1');
        expect(reminder.offsetDays).toBe(30);
        expect(reminder.status).toBe('scheduled');
        expect(reminder.fireAt).toBe('2027-12-16');
        expect(reminder.createdAt).toBe('2026-02-01');
    });

    test('persiste el recordatorio creado en el repositorio', async () => {
        const reminder = await useCase.execute({ warrantyId: 'war-1', offsetDays: 30 });

        expect(await reminderRepository.findById(reminder.id)).toEqual(reminder);
    });

    test('lanza NotFoundError cuando la garantía no existe', async () => {
        await expect(useCase.execute({ warrantyId: 'desconocida', offsetDays: 30 })).rejects.toThrow(NotFoundError);
    });

    test('no persiste nada cuando la garantía no existe', async () => {
        await useCase.execute({ warrantyId: 'desconocida', offsetDays: 30 }).catch(() => {});

        expect(await reminderRepository.findByWarrantyId('desconocida')).toHaveLength(0);
    });

});
