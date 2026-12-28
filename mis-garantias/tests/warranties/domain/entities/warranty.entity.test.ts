// Tests de la entidad Warranty: creación/normalización, validación de duración, tipo y fechas,
// cálculo de endDate (incluido el borde de fin de mes) y los estados derivados (getStatus/isExpired).
// Sin ellos, una regla de cobertura rota pasaría desapercibida.

import { describe, expect, test } from "@jest/globals";
import { Warranty } from "../../../../src/warranties/domain/entities/warranty.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

const baseInput = {
    productId: 'prod-1',
    type: 'manufacturer' as const,
    provider: 'Acme',
    startDate: '2026-01-01',
    durationMonths: 12,
    productPurchaseDate: '2026-01-01',
};

describe('Warranty entity', () => {

    test('crea una garantía, normaliza sus campos y asigna el id', () => {
        const warranty = Warranty.create({ ...baseInput, productId: '  prod-1 ', provider: '  Acme ' }, 'war-1', '2026-01-01');

        expect(warranty).toBeInstanceOf(Warranty);
        expect(warranty.id).toBe('war-1');
        expect(warranty.productId).toBe('prod-1');
        expect(warranty.provider).toBe('Acme');
        expect(warranty.createdAt).toBe('2026-01-01');
        expect(warranty.updatedAt).toBe('2026-01-01');
        expect(warranty.isArchived).toBe(false);
    });

    test('calcula endDate como startDate + durationMonths', () => {
        const warranty = Warranty.create(baseInput, 'war-1', '2026-01-01');
        expect(warranty.endDate).toBe('2027-01-01');
    });

    test('ajusta endDate al último día del mes cuando el día no existe (31 ene + 1 mes)', () => {
        const warranty = Warranty.create(
            { ...baseInput, startDate: '2026-01-31', durationMonths: 1, productPurchaseDate: '2026-01-31' },
            'war-1',
            '2026-01-31',
        );
        expect(warranty.endDate).toBe('2026-02-28');
    });

    test('Rechaza el id vacío', () => {
        expect(() => Warranty.create(baseInput, '', '2026-01-01')).toThrow(new ValidationError('El id es obligatorio'));
    });

    test.each(['', '   '])('Rechaza el producto vacío %j', productId => {
        expect(() => Warranty.create({ ...baseInput, productId }, 'war-1', '2026-01-01'))
            .toThrow(new ValidationError('El producto es obligatorio'));
    });

    test('Rechaza un tipo de garantía no válido', () => {
        expect(() => Warranty.create({ ...baseInput, type: 'premium' as never }, 'war-1', '2026-01-01'))
            .toThrow(new ValidationError('El tipo de garantía premium no es válido'));
    });

    test('Rechaza el proveedor vacío', () => {
        expect(() => Warranty.create({ ...baseInput, provider: '  ' }, 'war-1', '2026-01-01'))
            .toThrow(new ValidationError('El proveedor es obligatorio'));
    });

    test.each([0, 241, 12.5, NaN])('Rechaza la duración no válida %j', durationMonths => {
        expect(() => Warranty.create({ ...baseInput, durationMonths }, 'war-1', '2026-01-01'))
            .toThrow(new ValidationError('La duración debe ser un entero entre 1 y 240 meses'));
    });

    test.each([1, 240])('Acepta la duración en el límite %j', durationMonths => {
        expect(() => Warranty.create({ ...baseInput, durationMonths }, 'war-1', '2026-01-01')).not.toThrow();
    });

    test('Rechaza una fecha de inicio anterior a la compra del producto', () => {
        expect(() => Warranty.create(
            { ...baseInput, startDate: '2025-12-31', productPurchaseDate: '2026-01-01' },
            'war-1',
            '2026-01-01',
        )).toThrow(new ValidationError('La fecha de inicio no puede ser anterior a la fecha de compra del producto'));
    });

    describe('getStatus', () => {
        const warranty = Warranty.create(baseInput, 'war-1', '2026-01-01'); // endDate = 2027-01-01

        test('devuelve "expired" cuando hoy es posterior a endDate', () => {
            expect(warranty.getStatus('2027-01-02', 30)).toBe('expired');
        });

        test('devuelve "expiring" cuando quedan días dentro del umbral', () => {
            expect(warranty.getStatus('2026-12-20', 30)).toBe('expiring');
        });

        test('devuelve "active" cuando quedan más días que el umbral', () => {
            expect(warranty.getStatus('2026-06-01', 30)).toBe('active');
        });
    });

    describe('isExpired', () => {
        const warranty = Warranty.create(baseInput, 'war-1', '2026-01-01'); // endDate = 2027-01-01

        test('es true cuando hoy es posterior a endDate', () => {
            expect(warranty.isExpired('2027-01-02')).toBe(true);
        });

        test('es false cuando hoy no supera endDate', () => {
            expect(warranty.isExpired('2026-12-01')).toBe(false);
        });
    });

    test('Impide modificar los datos de la garantía en ejecución', () => {
        const warranty = Warranty.create(baseInput, 'war-1', '2026-01-01');

        expect(Reflect.set(warranty, 'id', 'otro-id')).toBe(false);
        expect(Reflect.set(warranty, 'durationMonths', 999)).toBe(false);
        expect(warranty.id).toBe('war-1');
        expect(warranty.durationMonths).toBe(12);
    });
});
