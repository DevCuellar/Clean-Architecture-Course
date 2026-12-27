// Tests del caso de uso Create__Entity__UseCase: comprueban la creación completa, la asignación de id y el guardado.
// Usan el repositorio in-memory real (sin mocks); sin ellos, un fallo en la coordinación del caso de uso pasaría desapercibido.

import { describe, expect, test } from "vitest";
import { Create__Entity__UseCase } from "../../../../src/__context__/application/use-cases/__action__.use-case.ts";
import { InMemory__Entity__Repository } from "../../../../src/__context__/infraestructure/repositories/in-memory.__entity__-repository.ts";
import { CryptoIdGenerator } from "../../../../src/shared/infraestructure/services/crypto.id-generator.ts";
import { __Entity__ } from "../../../../src/__context__/domain/entities/__entity__.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

describe('Create__Entity__UseCase', () => {

    test('Crea un __entity__ y lo devuelve', async () => {
        const repository = new InMemory__Entity__Repository();
        const useCase = new Create__Entity__UseCase(repository, new CryptoIdGenerator());

        const __entity__ = await useCase.execute({ reference: 'REF-1', amount: 100 });

        expect(__entity__).toBeInstanceOf(__Entity__);
        expect(__entity__.reference).toBe('REF-1');
        expect(__entity__.amount).toBe(100);
    });

    test('Asigna un id al __entity__ creado', async () => {
        const repository = new InMemory__Entity__Repository();
        const useCase = new Create__Entity__UseCase(repository, new CryptoIdGenerator());

        const __entity__ = await useCase.execute({ reference: 'REF-1', amount: 100 });

        expect(typeof __entity__.id).toBe('string');
        expect(__entity__.id.length).toBeGreaterThan(0);
    });

    test('Guarda el __entity__ creado en el repositorio', async () => {
        const repository = new InMemory__Entity__Repository();
        const useCase = new Create__Entity__UseCase(repository, new CryptoIdGenerator());

        const __entity__ = await useCase.execute({ reference: 'REF-1', amount: 100 });

        expect(await repository.findById(__entity__.id)).toBe(__entity__);
    });

    test.each([
        { reference: '', amount: 100 },
        { reference: 'REF-1', amount: 0 },
    ])('Rechaza la creación con datos inválidos %j', async (input) => {
        const repository = new InMemory__Entity__Repository();
        const useCase = new Create__Entity__UseCase(repository, new CryptoIdGenerator());

        await expect(useCase.execute(input)).rejects.toThrow(ValidationError);
    });

    test('No guarda nada en el repositorio cuando la validación falla', async () => {
        const repository = new InMemory__Entity__Repository();
        const useCase = new Create__Entity__UseCase(repository, new CryptoIdGenerator());

        await useCase.execute({ reference: '', amount: 100 }).catch(() => {});

        expect(await repository.findAll()).toHaveLength(0);
    });

})
