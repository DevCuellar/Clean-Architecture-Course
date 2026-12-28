// Tests de la entidad Product (raíz de agregado): campos obligatorios, normalización de opcionales,
// validación del importe de compra (Money) y que los timestamps de creación coincidan.
// Sin ellos, podrían circular productos inválidos que corrompen el resto del agregado.

import { describe, expect, test } from "@jest/globals";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

const baseInput = {
    name: 'Laptop',
    categoryId: 'cat-1',
    purchaseDate: '2026-01-01',
};

describe('Product entity', () => {

    test('crea un producto, normaliza los opcionales y asigna el id', () => {
        const product = Product.create(
            { ...baseInput, name: '  Laptop ', brand: '  Dell ', notes: '   ' },
            'prod-1',
            '2026-01-01',
        );

        expect(product).toBeInstanceOf(Product);
        expect(product.id).toBe('prod-1');
        expect(product.name).toBe('Laptop');
        expect(product.brand).toBe('Dell');
        expect(product.notes).toBeUndefined();
    });

    test('en la creación createdAt y updatedAt son iguales a now', () => {
        const product = Product.create(baseInput, 'prod-1', '2026-01-01');
        expect(product.createdAt).toBe('2026-01-01');
        expect(product.updatedAt).toBe('2026-01-01');
    });

    test('Rechaza el id vacío', () => {
        expect(() => Product.create(baseInput, '', '2026-01-01')).toThrow(new ValidationError('El id es obligatorio'));
    });

    test('Rechaza el nombre vacío', () => {
        expect(() => Product.create({ ...baseInput, name: '  ' }, 'prod-1', '2026-01-01'))
            .toThrow(new ValidationError('El nombre es obligatorio'));
    });

    test('Rechaza la categoría vacía', () => {
        expect(() => Product.create({ ...baseInput, categoryId: '  ' }, 'prod-1', '2026-01-01'))
            .toThrow(new ValidationError('La categoría es obligatoria'));
    });

    test('sin purchasePrice, el importe queda undefined', () => {
        const product = Product.create(baseInput, 'prod-1', '2026-01-01');
        expect(product.purchasePrice).toBeUndefined();
    });

    test('con purchasePrice válido, construye el Money', () => {
        const product = Product.create(
            { ...baseInput, purchasePrice: { amountCents: 150000, currency: 'MXN' } },
            'prod-1',
            '2026-01-01',
        );
        expect(product.purchasePrice).toEqual({ amountCents: 150000, currency: 'MXN' });
    });

    test('Rechaza un importe de compra con centavos no válidos', () => {
        expect(() => Product.create(
            { ...baseInput, purchasePrice: { amountCents: -1, currency: 'MXN' } },
            'prod-1',
            '2026-01-01',
        )).toThrow(new ValidationError('El precio de compra debe ser un entero de centavos mayor o igual que cero'));
    });

    test('Rechaza un importe de compra con moneda no válida', () => {
        expect(() => Product.create(
            { ...baseInput, purchasePrice: { amountCents: 100, currency: 'GBP' } },
            'prod-1',
            '2026-01-01',
        )).toThrow(new ValidationError('El precio de compra: la moneda debe ser una moneda válida (MXN, USD, EUR, COP, ARS, CLP, PEN)'));
    });

    test('Impide modificar los datos del producto en ejecución', () => {
        const product = Product.create(baseInput, 'prod-1', '2026-01-01');

        expect(Reflect.set(product, 'id', 'otro-id')).toBe(false);
        expect(Reflect.set(product, 'name', 'Otro')).toBe(false);
        expect(product.id).toBe('prod-1');
        expect(product.name).toBe('Laptop');
    });
});
