// Tests de la entidad Settings (singleton sin id): validación de moneda, idioma, tema, notificaciones,
// desfases de recordatorio y umbral de "por vencer", además de la inmutabilidad de la entidad y de su
// array de desfases. Sin ellos, el resto del dominio podría confiar en una configuración incoherente.

import { describe, expect, test } from "@jest/globals";
import { Settings } from "../../../../src/settings/domain/entities/settings.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

const baseInput = {
    currency: 'MXN' as const,
    locale: 'es-MX',
    reminderOffsetsDays: [30, 7, 1],
    notificationsEnabled: true,
    theme: 'system' as const,
    expiringThresholdDays: 30,
};

describe('Settings entity', () => {

    test('crea la configuración y normaliza el locale', () => {
        const settings = Settings.create({ ...baseInput, locale: '  es-MX ' });

        expect(settings).toBeInstanceOf(Settings);
        expect(settings.currency).toBe('MXN');
        expect(settings.locale).toBe('es-MX');
        expect(settings.theme).toBe('system');
        expect(settings.reminderOffsetsDays).toEqual([30, 7, 1]);
    });

    test('Rechaza una moneda no válida', () => {
        expect(() => Settings.create({ ...baseInput, currency: 'GBP' as never }))
            .toThrow(new ValidationError('La moneda debe ser una moneda válida (MXN, USD, EUR, COP, ARS, CLP, PEN)'));
    });

    test('Rechaza el locale vacío', () => {
        expect(() => Settings.create({ ...baseInput, locale: '  ' }))
            .toThrow(new ValidationError('El idioma (locale) es obligatorio'));
    });

    test('Rechaza un tema no válido', () => {
        expect(() => Settings.create({ ...baseInput, theme: 'neon' as never }))
            .toThrow(new ValidationError('El tema neon no es válido'));
    });

    test('Rechaza notificaciones no booleanas', () => {
        expect(() => Settings.create({ ...baseInput, notificationsEnabled: 'sí' as never }))
            .toThrow(new ValidationError('El indicador de notificaciones debe ser booleano'));
    });

    test.each([[[-1, 7]], [[7.5]], ['no-es-array']])('Rechaza los desfases de recordatorio no válidos %j', reminderOffsetsDays => {
        expect(() => Settings.create({ ...baseInput, reminderOffsetsDays: reminderOffsetsDays as never }))
            .toThrow(new ValidationError('Los desfases de recordatorio deben ser una lista de enteros mayores o iguales que cero'));
    });

    test.each([-1, 30.5, NaN])('Rechaza el umbral de "por vencer" no válido %j', expiringThresholdDays => {
        expect(() => Settings.create({ ...baseInput, expiringThresholdDays }))
            .toThrow(new ValidationError('El umbral de "por vencer" debe ser un entero mayor o igual que cero'));
    });

    test('Impide modificar la configuración en ejecución', () => {
        const settings = Settings.create(baseInput);

        expect(Reflect.set(settings, 'theme', 'dark')).toBe(false);
        expect(settings.theme).toBe('system');
    });

    test('Impide modificar el array de desfases de recordatorio', () => {
        const settings = Settings.create(baseInput);

        expect(Reflect.set(settings.reminderOffsetsDays, 0, 999)).toBe(false);
        expect(settings.reminderOffsetsDays[0]).toBe(30);
    });
});
