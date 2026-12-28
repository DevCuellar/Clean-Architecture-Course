// Tests del caso de uso ListProductsUseCase: devuelve lista vacía sin productos y todos los guardados cuando
// los hay. Usa el repositorio SQLite real sembrado con entidades construidas directamente.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListProductsUseCase } from "../../../../src/products/application/use-cases/list-products.use-case.ts";
import { SqliteProductRepository } from "../../../../src/products/infraestructure/repositories/sqlite.product-repository.ts";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteProductRepository;
let useCase: ListProductsUseCase;

beforeEach(async () => {
    repository = new SqliteProductRepository(await createTestDatabase());
    useCase = new ListProductsUseCase({ repository });
});

function seed(id: string): Promise<void> {
    return repository.save(Product.create({ name: 'Producto', categoryId: 'cat-1', purchaseDate: '2026-01-15' }, id, '2026-01-15'));
}

describe('ListProductsUseCase', () => {

    test('devuelve una lista vacía cuando no hay productos', async () => {
        expect(await useCase.execute()).toEqual([]);
    });

    test('devuelve todos los productos guardados', async () => {
        await seed('prod-1');
        await seed('prod-2');

        const products = await useCase.execute();

        expect(products.map(p => p.id).sort()).toEqual(['prod-1', 'prod-2']);
    });

});
