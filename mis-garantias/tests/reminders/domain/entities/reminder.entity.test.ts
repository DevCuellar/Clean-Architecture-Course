// Tests de la entidad Reminder: creación, estado por defecto, validación del desfase en días
// y el cálculo de fireAt (fin de la garantía − offsetDays). Sin ellos, un aviso podría dispararse
// en el momento equivocado o no dispararse.

import { describe, expect, test } from "@jest/globals";
import { Reminder } from "../../../../src/reminders/domain/entities/reminder.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

const baseInput = {
    warrantyId: 'war-1',
    offsetDays: 7,
    warrantyEndDate: '2027-01-01',
};

describe('Reminder entity', () => {

    test('crea un recordatorio, normaliza y usa "scheduled" por defecto', () => {
        const reminder = Reminder.create({ ...baseInput, warrantyId: '  war-1 ' }, 'rem-1', '2026-01-01');

        expect(reminder).toBeInstanceOf(Reminder);
        expect(reminder.id).toBe('rem-1');
        expect(reminder.warrantyId).toBe('war-1');
        expect(reminder.status).toBe('scheduled');
        expect(reminder.createdAt).toBe('2026-01-01');
    });

    test('calcula fireAt como warrantyEndDate - offsetDays', () => {
        const reminder = Reminder.create(baseInput, 'rem-1', '2026-01-01');
        expect(reminder.fireAt).toBe('2026-12-25');
    });

    test('con offsetDays 0, fireAt coincide con el fin de la garantía', () => {
        const reminder = Reminder.create({ ...baseInput, offsetDays: 0 }, 'rem-1', '2026-01-01');
        expect(reminder.fireAt).toBe('2027-01-01');
    });

    test('Rechaza el id vacío', () => {
        expect(() => Reminder.create(baseInput, '', '2026-01-01')).toThrow(new ValidationError('El id es obligatorio'));
    });

    test('Rechaza la garantía vacía', () => {
        expect(() => Reminder.create({ ...baseInput, warrantyId: '  ' }, 'rem-1', '2026-01-01'))
            .toThrow(new ValidationError('La garantía es obligatoria'));
    });

    test.each([-1, 7.5, NaN])('Rechaza el desfase no válido %j', offsetDays => {
        expect(() => Reminder.create({ ...baseInput, offsetDays }, 'rem-1', '2026-01-01'))
            .toThrow(new ValidationError('El desfase en días debe ser un entero mayor o igual que cero'));
    });

    test('Rechaza un estado no válido', () => {
        expect(() => Reminder.create({ ...baseInput, status: 'done' as never }, 'rem-1', '2026-01-01'))
            .toThrow(new ValidationError('El estado done no es válido'));
    });

    test('Impide modificar los datos del recordatorio en ejecución', () => {
        const reminder = Reminder.create(baseInput, 'rem-1', '2026-01-01');

        expect(Reflect.set(reminder, 'id', 'otro-id')).toBe(false);
        expect(Reflect.set(reminder, 'offsetDays', 999)).toBe(false);
        expect(reminder.id).toBe('rem-1');
        expect(reminder.offsetDays).toBe(7);
    });
});
