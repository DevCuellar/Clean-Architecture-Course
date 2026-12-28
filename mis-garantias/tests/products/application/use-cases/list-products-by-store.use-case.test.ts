// Tests del caso de uso ListProductsByStoreUseCase: devuelve solo los productos comprados en la tienda pedida.
// Usa el repositorio SQLite real sembrado con entidades de distintas tiendas.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { ListProductsByStoreUseCase } from "../../../../src/products/application/use-cases/list-products-by-store.use-case.ts";
import { SqliteProductRepository } from "../../../../src/products/infraestructure/repositories/sqlite.product-repository.ts";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteProductRepository;
let useCase: ListProductsByStoreUseCase;

beforeEach(async () => {
    repository = new SqliteProductRepository(await createTestDatabase());
    useCase = new ListProductsByStoreUseCase({ repository });
});

function seed(id: string, storeId: string): Promise<void> {
    return repository.save(Product.create({ name: 'Producto', categoryId: 'cat-1', purchaseDate: '2026-01-15', storeId }, id, '2026-01-15'));
}

describe('ListProductsByStoreUseCase', () => {

    test('devuelve solo los productos de la tienda indicada', async () => {
        await seed('prod-1', 'store-1');
        await seed('prod-2', 'store-2');

        const products = await useCase.execute('store-2');

        expect(products.map(p => p.id)).toEqual(['prod-2']);
    });

    test('devuelve una lista vacía cuando ninguna coincide', async () => {
        await seed('prod-1', 'store-1');

        expect(await useCase.execute('store-inexistente')).toEqual([]);
    });

});
