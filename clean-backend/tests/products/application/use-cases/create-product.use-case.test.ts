// Tests del caso de uso CreateProductUseCase: comprueban la creación completa, la asignación de id y el guardado.
// Usan el repositorio in-memory real (sin mocks); sin ellos, un fallo en la coordinación del caso de uso pasaría desapercibido.

import { describe, expect, test } from "vitest";
import { CreateProductUseCase } from "../../../../src/products/application/use-cases/create-product.use-case.ts";
import { InMemoryProductRepository } from "../../../../src/products/infraestructure/repositories/in-memory.product-repository.ts";
import { CryptoIdGenerator } from "../../../../src/shared/infraestructure/services/crypto.id-generator.ts";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { ValidationError } from "../../../../src/shared/domain/errors/domain.errors.ts";

const validInput = () => ({ name: 'Teclado', price: 49.9, stock: 10, description: 'Teclado mecánico', category: 'Periféricos' });

describe('CreateProductUseCase', () => {

    test('Crea un producto y lo devuelve', async () => {
        const repository = new InMemoryProductRepository();
        const useCase = new CreateProductUseCase(repository, new CryptoIdGenerator());

        const product = await useCase.execute(validInput());

        expect(product).toBeInstanceOf(Product);
        expect(product.name).toBe('Teclado');
        expect(product.price).toBe(49.9);
        expect(product.stock).toBe(10);
        expect(product.category).toBe('Periféricos');
    });

    test('Asigna un id al producto creado', async () => {
        const repository = new InMemoryProductRepository();
        const useCase = new CreateProductUseCase(repository, new CryptoIdGenerator());

        const product = await useCase.execute(validInput());

        expect(typeof product.id).toBe('string');
        expect(product.id.length).toBeGreaterThan(0);
    });

    test('Guarda el producto creado en el repositorio', async () => {
        const repository = new InMemoryProductRepository();
        const useCase = new CreateProductUseCase(repository, new CryptoIdGenerator());

        const product = await useCase.execute(validInput());

        expect(await repository.findById(product.id)).toBe(product);
    });

    test.each([
        { ...validInput(), name: '' },
        { ...validInput(), price: -1 },
        { ...validInput(), stock: 1.5 },
        { ...validInput(), description: '' },
        { ...validInput(), category: '' },
    ])('Rechaza la creación con datos inválidos %j', async (input) => {
        const repository = new InMemoryProductRepository();
        const useCase = new CreateProductUseCase(repository, new CryptoIdGenerator());

        await expect(useCase.execute(input)).rejects.toThrow(ValidationError);
    });

    test('No guarda nada en el repositorio cuando la validación falla', async () => {
        const repository = new InMemoryProductRepository();
        const useCase = new CreateProductUseCase(repository, new CryptoIdGenerator());

        await useCase.execute({ ...validInput(), name: '' }).catch(() => {});

        expect(await repository.findAll()).toHaveLength(0);
    });

})
