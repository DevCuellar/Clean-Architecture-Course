// Tests del repositorio SQLite de Reminder: persistencia y consulta reales contra sql.js. Verifican el
// round-trip entidad -> fila -> entidad (incluido el campo derivado fireAt que sí se persiste y el
// notificationId opcional), las consultas por garantía y por estado, el upsert de save y el borrado.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { Reminder } from "../../../../src/reminders/domain/entities/reminder.entity.ts";
import { SqliteReminderRepository } from "../../../../src/reminders/infraestructure/repositories/sqlite.reminder-repository.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteReminderRepository;

beforeEach(async () => {
    repository = new SqliteReminderRepository(await createTestDatabase());
});

function buildReminder(id: string, overrides: Partial<Parameters<typeof Reminder.create>[0]> = {}): Reminder {
    return Reminder.create(
        {
            warrantyId: 'war-1',
            offsetDays: 30,
            warrantyEndDate: '2028-01-15',
            ...overrides,
        },
        id,
        '2026-01-15',
    );
}

describe('SqliteReminderRepository', () => {

    test('guarda un recordatorio y lo recupera por id conservando todos los campos', async () => {
        const reminder = buildReminder('rem-1', { notificationId: 'notif-9' });
        await repository.save(reminder);

        const found = await repository.findById('rem-1');

        expect(found).toBeInstanceOf(Reminder);
        expect(found).toEqual(reminder);
    });

    test('restaura el fireAt derivado tal como se calculó al crear', async () => {
        await repository.save(buildReminder('rem-1', { offsetDays: 30 }));

        const found = await repository.findById('rem-1');

        expect(found?.fireAt).toBe('2027-12-16');
    });

    test('el notificationId ausente se recupera como undefined', async () => {
        await repository.save(buildReminder('rem-1'));

        const found = await repository.findById('rem-1');

        expect(found?.notificationId).toBeUndefined();
    });

    test('findById devuelve null cuando el recordatorio no existe', async () => {
        expect(await repository.findById('desconocido')).toBeNull();
    });

    test('findByWarrantyId devuelve solo los recordatorios de esa garantía', async () => {
        await repository.save(buildReminder('rem-1', { warrantyId: 'war-1' }));
        await repository.save(buildReminder('rem-2', { warrantyId: 'war-2' }));

        const found = await repository.findByWarrantyId('war-1');

        expect(found.map(r => r.id)).toEqual(['rem-1']);
    });

    test('findByStatus filtra por estado', async () => {
        await repository.save(buildReminder('rem-1', { status: 'scheduled' }));
        await repository.save(buildReminder('rem-2', { status: 'cancelled' }));

        const found = await repository.findByStatus('cancelled');

        expect(found.map(r => r.id)).toEqual(['rem-2']);
    });

    test('delete elimina el recordatorio', async () => {
        await repository.save(buildReminder('rem-1'));

        await repository.delete('rem-1');

        expect(await repository.findById('rem-1')).toBeNull();
    });
});
