import { describe, expect, test } from "vitest";
import Database from "better-sqlite3";
import { SqlitePaymentRepository } from "../../../../src/payments/infraestructure/repositories/sqlite.payment-repository.ts";
import { Payment } from "../../../../src/payments/domain/entities/payment.entity.ts";
import { ConflictError } from "../../../../src/shared/domain/errors/domain.errors.ts";

// Cada test usa una base de datos SQLite en memoria (:memory:): aislada, rápida y sin tocar el disco.
const createRepository = () => new SqlitePaymentRepository(new Database(":memory:"));

describe('SqlitePaymentRepository', () => {

    test('Devuelve undefined cuando el id no está registrado', async () => {
        const repository = createRepository();

        expect(await repository.findById('id-1')).toBeUndefined();
    });

    test('Guarda un pago y lo recupera por su id', async () => {
        const repository = createRepository();
        const payment = Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-1');

        await repository.save(payment);
        const found = await repository.findById('id-1');

        // La lectura rehidrata una instancia nueva, así que comparamos por campos (no por referencia).
        expect(found).toBeInstanceOf(Payment);
        expect(found?.id).toBe('id-1');
        expect(found?.reference).toBe('REF-1');
        expect(found?.amount).toBe(100);
        expect(found?.customerId).toBe('cli-1');
        expect(found?.status).toBe('pending');
    });

    test('Rechaza guardar un id ya registrado', async () => {
        const repository = createRepository();
        await repository.save(Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-1'));

        const duplicate = Payment.create({ reference: 'REF-2', amount: 200, customerId: 'cli-2' }, 'id-1');

        await expect(repository.save(duplicate)).rejects.toThrow(new ConflictError('El pago ya está registrado'));
    });

    test('findAll devuelve todos los pagos guardados', async () => {
        const repository = createRepository();
        await repository.save(Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-1'));
        await repository.save(Payment.create({ reference: 'REF-2', amount: 200, customerId: 'cli-2' }, 'id-2'));

        const payments = await repository.findAll();

        expect(payments).toHaveLength(2);
        expect(payments.map((payment) => payment.id)).toEqual(expect.arrayContaining(['id-1', 'id-2']));
    });

    test('Cada instancia del repositorio mantiene su propio almacenamiento', async () => {
        const repositoryA = createRepository();
        const repositoryB = createRepository();

        await repositoryA.save(Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-1'));

        expect(await repositoryB.findById('id-1')).toBeUndefined();
    });

})
