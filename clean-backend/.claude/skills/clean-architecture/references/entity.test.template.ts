// Tests de la entidad __Entity__: comprueban creación/normalización, validaciones e inmutabilidad en ejecución.
// Sin ellos, una regla de negocio rota pasaría desapercibida.

import { describe, expect, test } from "vitest";
import { __Entity__ } from "../../../../src/__context__/domain/entities/__entity__.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

describe('__Entity__ entity', () => {

    test('crea un __entity__ y normaliza sus campos', () => {

        const __entity__ = __Entity__.create({ reference: '  REF-1 ', amount: 100 }, 'id-de-prueba');

        expect(__entity__).toBeInstanceOf(__Entity__);
        expect(__entity__.reference).toBe('REF-1');
        expect(__entity__.amount).toBe(100);
    });

    test('asigna el id proporcionado', () => {
        const __entity__ = __Entity__.create({ reference: 'REF-1', amount: 100 }, 'id-de-prueba');
        expect(__entity__.id).toBe('id-de-prueba');
    });

    test('Rechaza el id vacío', () => {
        expect(() => __Entity__.create({ reference: 'REF-1', amount: 100 }, '')).toThrow(new ValidationError('El id es obligatorio'));
    });

    test.each(['', '    ', '\t\n'])('Rechaza la referencia vacía %j', reference => {
        expect(() => __Entity__.create({ reference, amount: 100 }, 'id-de-prueba')).toThrow(new ValidationError('La referencia es obligatoria'));
    });

    test.each([0, -1, -100, NaN, Infinity])('Rechaza el importe no válido %j', amount => {
        expect(() => __Entity__.create({ reference: 'REF-1', amount }, 'id-de-prueba')).toThrow(new ValidationError('El importe debe ser un número mayor que cero'));
    });

    test('Impide modificar los datos del __entity__ en ejecución', () => {
        const __entity__ = __Entity__.create({ reference: 'REF-1', amount: 100 }, 'id-de-prueba');

        expect(Reflect.set(__entity__, 'id', 'otro-id')).toBe(false);
        expect(Reflect.set(__entity__, 'amount', 999)).toBe(false);
        expect(__entity__.id).toBe('id-de-prueba');
        expect(__entity__.amount).toBe(100);
    });

})
