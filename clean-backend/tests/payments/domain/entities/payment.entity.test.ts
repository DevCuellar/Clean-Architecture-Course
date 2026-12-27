import { describe, expect, test } from "vitest";
import { Payment } from "../../../../src/payments/domain/entities/payment.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

describe('Payment entity', () => {

    test('crea un pago y normaliza referencia y cliente', () => {

        const payment = Payment.create({ reference: '  REF-1 ', amount: 100, customerId: '  cli-1  ' }, 'id-de-prueba');

        expect(payment).toBeInstanceOf(Payment);
        expect(payment.reference).toBe('REF-1');
        expect(payment.customerId).toBe('cli-1');
        expect(payment.amount).toBe(100);
    });

    test('asigna el id proporcionado', () => {
        const payment = Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-de-prueba');
        expect(payment.id).toBe('id-de-prueba');
    });

    test('un pago nace con estado pending por defecto', () => {
        const payment = Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-de-prueba');
        expect(payment.status).toBe('pending');
    });

    test('genera createdAt y updatedAt como fechas iguales en la creación', () => {
        const payment = Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-de-prueba');
        expect(payment.createdAt).toBeInstanceOf(Date);
        expect(payment.updatedAt).toBeInstanceOf(Date);
        expect(payment.updatedAt.getTime()).toBe(payment.createdAt.getTime());
    });

    test('Rechaza el id vacío', () => {
        expect(() => Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, '')).toThrow(new ValidationError('El id es obligatorio'));
    });

    test.each(['', '    ', '\t\n'])('Rechaza la referencia vacía %j', reference => {
        expect(() => Payment.create({ reference, amount: 100, customerId: 'cli-1' }, 'id-de-prueba')).toThrow(new ValidationError('La referencia es obligatoria'));
    });

    test.each(['', '    ', '\t\n'])('Rechaza el cliente vacío %j', customerId => {
        expect(() => Payment.create({ reference: 'REF-1', amount: 100, customerId }, 'id-de-prueba')).toThrow(new ValidationError('El cliente es obligatorio'));
    });

    test.each([0, -1, -100, NaN, Infinity])('Rechaza el importe no válido %j', amount => {
        expect(() => Payment.create({ reference: 'REF-1', amount, customerId: 'cli-1' }, 'id-de-prueba')).toThrow(new ValidationError('El importe debe ser un número mayor que cero'));
    });

    test('Rechaza un estado no válido', () => {
        expect(() => Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1', status: 'cancelled' as never }, 'id-de-prueba')).toThrow(new ValidationError('El estado cancelled no es válido'));
    });

    test('Impide modificar los datos del pago en ejecución', () => {
        const payment = Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-de-prueba');

        expect(Reflect.set(payment, 'id', 'otro-id')).toBe(false);
        expect(Reflect.set(payment, 'amount', 999)).toBe(false);
        expect(Reflect.set(payment, 'status', 'completed')).toBe(false);
        expect(payment.id).toBe('id-de-prueba');
        expect(payment.amount).toBe(100);
        expect(payment.status).toBe('pending');
    });

})
