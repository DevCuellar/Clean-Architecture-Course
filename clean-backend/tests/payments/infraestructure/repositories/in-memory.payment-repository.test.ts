import { describe, expect, test } from "vitest";
import { InMemoryPaymentRepository } from "../../../../src/payments/infraestructure/repositories/in-memory.payment-repository.ts";
import { Payment } from "../../../../src/payments/domain/entities/payment.entity.ts";
import { ConflictError } from "../../../../src/shared/domain/errors/domain.errors.ts";

describe('InMemoryPaymentRepository', () => {

    test('Devuelve undefined cuando el id no está registrado', async () => {
        const repository = new InMemoryPaymentRepository();

        expect(await repository.findById('id-1')).toBeUndefined();
    });

    test('Guarda un pago y lo recupera por su id', async () => {
        const repository = new InMemoryPaymentRepository();
        const payment = Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-1');

        await repository.save(payment);

        expect(await repository.findById('id-1')).toBe(payment);
    });

    test('Rechaza guardar un id ya registrado', async () => {
        const repository = new InMemoryPaymentRepository();
        await repository.save(Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-1'));

        const duplicate = Payment.create({ reference: 'REF-2', amount: 200, customerId: 'cli-2' }, 'id-1');

        await expect(repository.save(duplicate)).rejects.toThrow(new ConflictError('El pago ya está registrado'));
    });

    test('findAll devuelve todos los pagos guardados', async () => {
        const repository = new InMemoryPaymentRepository();
        const first = Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-1');
        const second = Payment.create({ reference: 'REF-2', amount: 200, customerId: 'cli-2' }, 'id-2');
        await repository.save(first);
        await repository.save(second);

        const payments = await repository.findAll();

        expect(payments).toHaveLength(2);
        expect(payments).toContain(first);
        expect(payments).toContain(second);
    });

    test('Cada instancia del repositorio mantiene su propio almacenamiento', async () => {
        const repositoryA = new InMemoryPaymentRepository();
        const repositoryB = new InMemoryPaymentRepository();

        await repositoryA.save(Payment.create({ reference: 'REF-1', amount: 100, customerId: 'cli-1' }, 'id-1'));

        expect(await repositoryB.findById('id-1')).toBeUndefined();
    });

})
