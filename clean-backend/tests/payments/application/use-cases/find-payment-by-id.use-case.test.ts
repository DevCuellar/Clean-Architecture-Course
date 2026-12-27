// Tests del caso de uso FindPaymentByIdUseCase: comprueban la lectura por id y el error cuando no existe.
// Usan el repositorio in-memory real (sin mocks); sin ellos, un fallo en la coordinación del caso de uso pasaría desapercibido.

import { describe, expect, test } from "vitest";
import { FindPaymentByIdUseCase } from "../../../../src/payments/application/use-cases/find-payment-by-id.use-case.ts";
import { CreatePaymentUseCase } from "../../../../src/payments/application/use-cases/create-payment.use-case.ts";
import { InMemoryPaymentRepository } from "../../../../src/payments/infraestructure/repositories/in-memory.payment-repository.ts";
import { CryptoIdGenerator } from "../../../../src/shared/infraestructure/services/crypto.id-generator.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";

describe('FindPaymentByIdUseCase', () => {

    test('Devuelve el pago cuando existe', async () => {
        const repository = new InMemoryPaymentRepository();
        const createPayment = new CreatePaymentUseCase(repository, new CryptoIdGenerator());
        const findPayment = new FindPaymentByIdUseCase(repository);

        const created = await createPayment.execute({ reference: 'REF-1', amount: 100, customerId: 'cli-1' });

        const found = await findPayment.execute(created.id);

        expect(found).toBe(created);
    });

    test('Lanza NotFoundError cuando el pago no existe', async () => {
        const repository = new InMemoryPaymentRepository();
        const findPayment = new FindPaymentByIdUseCase(repository);

        await expect(findPayment.execute('id-inexistente')).rejects.toThrow(new NotFoundError('Pago no encontrado'));
    });

})
