// Tests del caso de uso ListPaymentsUseCase: comprueban el listado vacío inicial y la recuperación de los pagos creados.
// Usan el repositorio in-memory real (sin mocks); sin ellos, un fallo en la coordinación del caso de uso pasaría desapercibido.

import { describe, expect, test } from "vitest";
import { ListPaymentsUseCase } from "../../../../src/payments/application/use-cases/list-payments.use-case.ts";
import { CreatePaymentUseCase } from "../../../../src/payments/application/use-cases/create-payment.use-case.ts";
import { InMemoryPaymentRepository } from "../../../../src/payments/infraestructure/repositories/in-memory.payment-repository.ts";
import { CryptoIdGenerator } from "../../../../src/shared/infraestructure/services/crypto.id-generator.ts";

describe('ListPaymentsUseCase', () => {

    test('Devuelve una lista vacía cuando no hay pagos', async () => {
        const repository = new InMemoryPaymentRepository();
        const useCase = new ListPaymentsUseCase(repository);

        expect(await useCase.execute()).toEqual([]);
    });

    test('Devuelve todos los pagos creados', async () => {
        const repository = new InMemoryPaymentRepository();
        const createPayment = new CreatePaymentUseCase(repository, new CryptoIdGenerator());
        const listPayments = new ListPaymentsUseCase(repository);

        const first = await createPayment.execute({ reference: 'REF-1', amount: 100, customerId: 'cli-1' });
        const second = await createPayment.execute({ reference: 'REF-2', amount: 200, customerId: 'cli-2' });

        const payments = await listPayments.execute();

        expect(payments).toHaveLength(2);
        expect(payments).toContain(first);
        expect(payments).toContain(second);
    });

})
