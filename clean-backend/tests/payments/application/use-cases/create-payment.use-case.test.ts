// Tests del caso de uso CreatePaymentUseCase: comprueban la creación completa, la asignación de id y el guardado.
// Usan el repositorio in-memory real (sin mocks); sin ellos, un fallo en la coordinación del caso de uso pasaría desapercibido.

import { describe, expect, test } from "vitest";
import { CreatePaymentUseCase } from "../../../../src/payments/application/use-cases/create-payment.use-case.ts";
import { InMemoryPaymentRepository } from "../../../../src/payments/infraestructure/repositories/in-memory.payment-repository.ts";
import { CryptoIdGenerator } from "../../../../src/shared/infraestructure/services/crypto.id-generator.ts";
import { Payment } from "../../../../src/payments/domain/entities/payment.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

describe('CreatePaymentUseCase', () => {

    test('Crea un pago y lo devuelve', async () => {
        const repository = new InMemoryPaymentRepository();
        const useCase = new CreatePaymentUseCase(repository, new CryptoIdGenerator());

        const payment = await useCase.execute({ reference: 'REF-1', amount: 100, customerId: 'cli-1' });

        expect(payment).toBeInstanceOf(Payment);
        expect(payment.reference).toBe('REF-1');
        expect(payment.amount).toBe(100);
        expect(payment.customerId).toBe('cli-1');
        expect(payment.status).toBe('pending');
    });

    test('Asigna un id al pago creado', async () => {
        const repository = new InMemoryPaymentRepository();
        const useCase = new CreatePaymentUseCase(repository, new CryptoIdGenerator());

        const payment = await useCase.execute({ reference: 'REF-1', amount: 100, customerId: 'cli-1' });

        expect(typeof payment.id).toBe('string');
        expect(payment.id.length).toBeGreaterThan(0);
    });

    test('Guarda el pago creado en el repositorio', async () => {
        const repository = new InMemoryPaymentRepository();
        const useCase = new CreatePaymentUseCase(repository, new CryptoIdGenerator());

        const payment = await useCase.execute({ reference: 'REF-1', amount: 100, customerId: 'cli-1' });

        expect(await repository.findById(payment.id)).toBe(payment);
    });

    test.each([
        { reference: '', amount: 100, customerId: 'cli-1' },
        { reference: 'REF-1', amount: 0, customerId: 'cli-1' },
        { reference: 'REF-1', amount: 100, customerId: '' },
    ])('Rechaza la creación con datos inválidos %j', async (input) => {
        const repository = new InMemoryPaymentRepository();
        const useCase = new CreatePaymentUseCase(repository, new CryptoIdGenerator());

        await expect(useCase.execute(input)).rejects.toThrow(ValidationError);
    });

    test('No guarda nada en el repositorio cuando la validación falla', async () => {
        const repository = new InMemoryPaymentRepository();
        const useCase = new CreatePaymentUseCase(repository, new CryptoIdGenerator());

        await useCase.execute({ reference: '', amount: 100, customerId: 'cli-1' }).catch(() => {});

        expect(await repository.findAll()).toHaveLength(0);
    });

})
