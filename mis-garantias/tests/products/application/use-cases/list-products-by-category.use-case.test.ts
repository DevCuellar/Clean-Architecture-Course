// Tests del caso de uso ListProductsByCategoryUseCase: devuelve solo los productos de la categoría pedida.
// Usa el repositorio SQLite real sembrado con entidades de distintas categorías.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListProductsByCategoryUseCase } from "../../../../src/products/application/use-cases/list-products-by-category.use-case.ts";
import { SqliteProductRepository } from "../../../../src/products/infraestructure/repositories/sqlite.product-repository.ts";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteProductRepository;
let useCase: ListProductsByCategoryUseCase;

beforeEach(async () => {
    repository = new SqliteProductRepository(await createTestDatabase());
    useCase = new ListProductsByCategoryUseCase({ repository });
});

function seed(id: string, categoryId: string): Promise<void> {
    return repository.save(Product.create({ name: 'Producto', categoryId, purchaseDate: '2026-01-15' }, id, '2026-01-15'));
}

describe('ListProductsByCategoryUseCase', () => {

    test('devuelve solo los productos de la categoría indicada', async () => {
        await seed('prod-1', 'cat-1');
        await seed('prod-2', 'cat-2');

        const products = await useCase.execute('cat-1');

        expect(products.map(p => p.id)).toEqual(['prod-1']);
    });

    test('devuelve una lista vacía cuando ninguna coincide', async () => {
        await seed('prod-1', 'cat-1');

        expect(await useCase.execute('cat-inexistente')).toEqual([]);
    });

});
