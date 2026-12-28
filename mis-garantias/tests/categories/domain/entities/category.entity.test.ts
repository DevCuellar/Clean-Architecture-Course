// Tests de la entidad Category: creación/normalización, formato de color hexadecimal y el rango
// válido de meses de garantía por defecto (0..240). Sin ellos, podrían circular categorías inválidas.

import { describe, expect, test } from "@jest/globals";
import { Category } from "../../../../src/categories/domain/entities/category.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

const baseInput = {
    name: 'Electrónica',
    icon: 'iphone',
    color: '#FFFFFF',
    defaultWarrantyMonths: 12,
};

describe('Category entity', () => {

    test('crea una categoría, normaliza sus campos y asigna el id', () => {
        const category = Category.create({ ...baseInput, name: '  Electrónica ', icon: '  iphone ' }, 'cat-1', '2026-01-01');

        expect(category).toBeInstanceOf(Category);
        expect(category.id).toBe('cat-1');
        expect(category.name).toBe('Electrónica');
        expect(category.icon).toBe('iphone');
        expect(category.isSystem).toBe(false);
        expect(category.createdAt).toBe('2026-01-01');
    });

    test('Rechaza el id vacío', () => {
        expect(() => Category.create(baseInput, '', '2026-01-01')).toThrow(new ValidationError('El id es obligatorio'));
    });

    test('Rechaza el nombre vacío', () => {
        expect(() => Category.create({ ...baseInput, name: '  ' }, 'cat-1', '2026-01-01'))
            .toThrow(new ValidationError('El nombre es obligatorio'));
    });

    test('Rechaza el icono vacío', () => {
        expect(() => Category.create({ ...baseInput, icon: '  ' }, 'cat-1', '2026-01-01'))
            .toThrow(new ValidationError('El icono es obligatorio'));
    });

    test.each(['#FFF', '#ffffff', '#1a2B3c'])('Acepta el color hexadecimal válido %j', color => {
        expect(() => Category.create({ ...baseInput, color }, 'cat-1', '2026-01-01')).not.toThrow();
    });

    test.each(['FFF', '#GG', '#1234', '#12345', 'blanco', ''])('Rechaza el color no válido %j', color => {
        expect(() => Category.create({ ...baseInput, color }, 'cat-1', '2026-01-01'))
            .toThrow(new ValidationError('El color debe tener formato hexadecimal (#RGB o #RRGGBB)'));
    });

    test.each([-1, 241, 12.5, NaN])('Rechaza los meses de garantía no válidos %j', defaultWarrantyMonths => {
        expect(() => Category.create({ ...baseInput, defaultWarrantyMonths }, 'cat-1', '2026-01-01'))
            .toThrow(new ValidationError('Los meses de garantía por defecto deben ser un entero entre 0 y 240'));
    });

    test.each([0, 240])('Acepta los meses de garantía en el límite %j', defaultWarrantyMonths => {
        expect(() => Category.create({ ...baseInput, defaultWarrantyMonths }, 'cat-1', '2026-01-01')).not.toThrow();
    });

    test('Impide modificar los datos de la categoría en ejecución', () => {
        const category = Category.create(baseInput, 'cat-1', '2026-01-01');

        expect(Reflect.set(category, 'id', 'otro-id')).toBe(false);
        expect(Reflect.set(category, 'defaultWarrantyMonths', 999)).toBe(false);
        expect(category.id).toBe('cat-1');
        expect(category.defaultWarrantyMonths).toBe(12);
    });
});
