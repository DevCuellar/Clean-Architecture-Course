// Tests del repositorio SQLite de Product: persistencia y consulta reales contra sql.js. Verifican el
// round-trip entidad -> fila -> entidad (incluido el Money del precio desmontado en dos columnas y los
// opcionales como NULL), el upsert de save, las consultas por categoría y tienda, y el borrado.

import { beforeEach, describe, expect, test } from "@jest/globals";
import { Product } from "../../../../src/products/domain/entities/product.entity.ts";
import { SqliteProductRepository } from "../../../../src/products/infraestructure/repositories/sqlite.product-repository.ts";
import { createTestDatabase } from "../../../shared/infraestructure/database/test-database.ts";

let repository: SqliteProductRepository;

beforeEach(async () => {
    repository = new SqliteProductRepository(await createTestDatabase());
});

function buildProduct(id: string, overrides: Partial<Parameters<typeof Product.create>[0]> = {}): Product {
    return Product.create(
        {
            name: 'Lavadora Bosch',
            categoryId: 'cat-1',
            purchaseDate: '2026-01-15',
            purchasePrice: { amountCents: 59999, currency: 'EUR' },
            storeId: 'store-1',
            brand: 'Bosch',
            ...overrides,
        },
        id,
        '2026-01-15',
    );
}

describe('SqliteProductRepository', () => {

    test('guarda un producto y lo recupera por id conservando todos los campos', async () => {
        const product = buildProduct('prod-1');
        await repository.save(product);

        const found = await repository.findById('prod-1');

        expect(found).not.toBeNull();
        expect(found).toBeInstanceOf(Product);
        expect(found).toEqual(product);
    });

    test('restaura el precio (Money) desde sus dos columnas', async () => {
        await repository.save(buildProduct('prod-1'));

        const found = await repository.findById('prod-1');

        expect(found?.purchasePrice).toEqual({ amountCents: 59999, currency: 'EUR' });
    });

    test('un producto sin opcionales se guarda y recupera con esos campos en undefined', async () => {
        const product = buildProduct('prod-1', { purchasePrice: undefined, storeId: undefined, brand: undefined });
        await repository.save(product);

        const found = await repository.findById('prod-1');

        expect(found?.purchasePrice).toBeUndefined();
        expect(found?.storeId).toBeUndefined();
        expect(found?.brand).toBeUndefined();
    });

    test('findById devuelve null cuando el producto no existe', async () => {
        expect(await repository.findById('desconocido')).toBeNull();
    });

    test('save actúa como upsert: vuelve a guardar el mismo id sin duplicar', async () => {
        await repository.save(buildProduct('prod-1', { name: 'Nombre viejo' }));
        await repository.save(buildProduct('prod-1', { name: 'Nombre nuevo' }));

        const all = await repository.findAll();
        expect(all).toHaveLength(1);
        expect(all[0].name).toBe('Nombre nuevo');
    });

    test('findAll devuelve todos los productos guardados', async () => {
        await repository.save(buildProduct('prod-1'));
        await repository.save(buildProduct('prod-2'));

        const all = await repository.findAll();

        expect(all).toHaveLength(2);
        expect(all.map(p => p.id).sort()).toEqual(['prod-1', 'prod-2']);
    });

    test('findByCategoryId filtra por categoría', async () => {
        await repository.save(buildProduct('prod-1', { categoryId: 'cat-1' }));
        await repository.save(buildProduct('prod-2', { categoryId: 'cat-2' }));

        const found = await repository.findByCategoryId('cat-1');

        expect(found.map(p => p.id)).toEqual(['prod-1']);
    });

    test('findByStoreId filtra por tienda', async () => {
        await repository.save(buildProduct('prod-1', { storeId: 'store-1' }));
        await repository.save(buildProduct('prod-2', { storeId: 'store-2' }));

        const found = await repository.findByStoreId('store-2');

        expect(found.map(p => p.id)).toEqual(['prod-2']);
    });

    test('delete elimina el producto', async () => {
        await repository.save(buildProduct('prod-1'));

        await repository.delete('prod-1');

        expect(await repository.findById('prod-1')).toBeNull();
    });
});
