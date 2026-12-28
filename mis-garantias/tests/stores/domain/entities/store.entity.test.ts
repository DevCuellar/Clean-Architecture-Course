// Tests de la entidad Store: creación/normalización, obligatoriedad del nombre y validación del
// email opcional. Sin ellos, podrían registrarse tiendas con contactos mal formados.

import { describe, expect, test } from "@jest/globals";
import { Store } from "../../../../src/stores/domain/entities/store.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

const baseInput = {
    name: 'MediaMarkt',
};

describe('Store entity', () => {

    test('crea una tienda, normaliza los opcionales y asigna el id', () => {
        const store = Store.create(
            { ...baseInput, name: '  MediaMarkt ', phone: '  600123123 ', address: '   ' },
            'store-1',
            '2026-01-01',
        );

        expect(store).toBeInstanceOf(Store);
        expect(store.id).toBe('store-1');
        expect(store.name).toBe('MediaMarkt');
        expect(store.phone).toBe('600123123');
        expect(store.address).toBeUndefined();
        expect(store.createdAt).toBe('2026-01-01');
    });

    test('Rechaza el id vacío', () => {
        expect(() => Store.create(baseInput, '', '2026-01-01')).toThrow(new ValidationError('El id es obligatorio'));
    });

    test('Rechaza el nombre vacío', () => {
        expect(() => Store.create({ ...baseInput, name: '  ' }, 'store-1', '2026-01-01'))
            .toThrow(new ValidationError('El nombre es obligatorio'));
    });

    test.each(['ventas@tienda.com', 'a.b-c@sub.dominio.mx'])('Acepta el email válido %j', email => {
        expect(() => Store.create({ ...baseInput, email }, 'store-1', '2026-01-01')).not.toThrow();
    });

    test.each(['correo', 'correo@', '@dominio.com', 'a b@dominio.com', 'a@dominio'])('Rechaza el email no válido %j', email => {
        expect(() => Store.create({ ...baseInput, email }, 'store-1', '2026-01-01'))
            .toThrow(new ValidationError('El email no tiene un formato válido'));
    });

    test('Acepta una tienda sin email', () => {
        const store = Store.create(baseInput, 'store-1', '2026-01-01');
        expect(store.email).toBeUndefined();
    });

    test('Impide modificar los datos de la tienda en ejecución', () => {
        const store = Store.create(baseInput, 'store-1', '2026-01-01');

        expect(Reflect.set(store, 'id', 'otro-id')).toBe(false);
        expect(Reflect.set(store, 'name', 'Otra')).toBe(false);
        expect(store.id).toBe('store-1');
        expect(store.name).toBe('MediaMarkt');
    });
});
