// Tests del caso de uso FindProductByIdUseCase: devuelve el producto cuando existe y lanza NotFoundError
// cuando no. Usa el repositorio SQLite real sembrado con una entidad construida directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { FindProductByIdUseCase } from "../../../../src/products/application/use-cases/find-product-by-id.use-case.ts";
import { SqliteProductRepository } from "../../../../src/products/infraestructure/repositories/sqlite.product-repository.ts";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { NotFoundError } from "../../../../src/shared/domain/errors/domain.errors.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteProductRepository;
let useCase: FindProductByIdUseCase;

beforeEach(async () => {
    repository = new SqliteProductRepository(await createTestDatabase());
    useCase = new FindProductByIdUseCase({ repository });
});

describe('FindProductByIdUseCase', () => {

    test('devuelve el producto cuando existe', async () => {
        const product = Product.create({ name: 'Lavadora', categoryId: 'cat-1', purchaseDate: '2026-01-15' }, 'prod-1', '2026-01-15');
        await repository.save(product);

        expect(await useCase.execute('prod-1')).toEqual(product);
    });

    test('lanza NotFoundError cuando el producto no existe', async () => {
        await expect(useCase.execute('desconocido')).rejects.toThrow(NotFoundError);
    });

});
