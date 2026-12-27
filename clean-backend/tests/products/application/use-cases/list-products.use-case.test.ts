// Tests del caso de uso ListProductsUseCase: comprueban el listado vacío inicial y la recuperación de los productos creados.
// Usan el repositorio in-memory real (sin mocks); sin ellos, un fallo en la coordinación del caso de uso pasaría desapercibido.

import { describe, expect, test } from "vitest";
import { ListProductsUseCase } from "../../../../src/products/application/use-cases/list-products.use-case.ts";
import { CreateProductUseCase } from "../../../../src/products/application/use-cases/create-product.use-case.ts";
import { InMemoryProductRepository } from "../../../../src/products/infraestructure/repositories/in-memory.product-repository.ts";
import { CryptoIdGenerator } from "../../../../src/shared/infraestructure/services/crypto.id-generator.ts";

describe('ListProductsUseCase', () => {

    test('Devuelve una lista vacía cuando no hay productos', async () => {
        const repository = new InMemoryProductRepository();
        const useCase = new ListProductsUseCase(repository);

        expect(await useCase.execute()).toEqual([]);
    });

    test('Devuelve todos los productos creados', async () => {
        const repository = new InMemoryProductRepository();
        const createProduct = new CreateProductUseCase(repository, new CryptoIdGenerator());
        const listProducts = new ListProductsUseCase(repository);

        const first = await createProduct.execute({ name: 'Teclado', price: 49.9, stock: 10, description: 'Teclado mecánico', category: 'Periféricos' });
        const second = await createProduct.execute({ name: 'Ratón', price: 19.9, stock: 5, description: 'Ratón óptico', category: 'Periféricos' });

        const products = await listProducts.execute();

        expect(products).toHaveLength(2);
        expect(products).toContain(first);
        expect(products).toContain(second);
    });

})
