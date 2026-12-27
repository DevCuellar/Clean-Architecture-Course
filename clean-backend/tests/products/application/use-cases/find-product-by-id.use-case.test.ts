// Tests del caso de uso FindProductByIdUseCase: comprueban la lectura por id y el error cuando no existe.
// Usan el repositorio in-memory real (sin mocks); sin ellos, un fallo en la coordinación del caso de uso pasaría desapercibido.

import { describe, expect, test } from "vitest";
import { FindProductByIdUseCase } from "../../../../src/products/application/use-cases/find-product-by-id.use-case.ts";
import { CreateProductUseCase } from "../../../../src/products/application/use-cases/create-product.use-case.ts";
import { InMemoryProductRepository } from "../../../../src/products/infraestructure/repositories/in-memory.product-repository.ts";
import { CryptoIdGenerator } from "../../../../src/shared/infraestructure/services/crypto.id-generator.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";

describe('FindProductByIdUseCase', () => {

    test('Devuelve el producto cuando existe', async () => {
        const repository = new InMemoryProductRepository();
        const createProduct = new CreateProductUseCase(repository, new CryptoIdGenerator());
        const findProduct = new FindProductByIdUseCase(repository);

        const created = await createProduct.execute({ name: 'Teclado', price: 49.9, stock: 10, description: 'Teclado mecánico', category: 'Periféricos' });

        const found = await findProduct.execute(created.id);

        expect(found).toBe(created);
    });

    test('Lanza NotFoundError cuando el producto no existe', async () => {
        const repository = new InMemoryProductRepository();
        const findProduct = new FindProductByIdUseCase(repository);

        await expect(findProduct.execute('id-inexistente')).rejects.toThrow(new NotFoundError('Producto no encontrado'));
    });

})
